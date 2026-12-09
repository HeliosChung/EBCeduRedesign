import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

const ADMIN_SESSION_KEY = "ebc_admin_verified_session_v2";
const LEGACY_SESSION_KEY = "ebc_local_admin_session";
const LOGIN_GUARD_KEY = "ebc_admin_login_guard";
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MS = 60 * 1000; // 60 seconds

// Default admin whitelist (always overridable/extendable via VITE_ADMIN_WHITELIST_EMAILS)
const DEFAULT_ADMIN_WHITELIST = [
  "sdhankr@gmail.com",
  "admin@gebc.co.kr",
  "admin@ebcedu.co.kr",
];

// SHA-256 hex of default master passcode (override via VITE_ADMIN_MASTER_HASH in production)
const DEFAULT_MASTER_HASH =
  "a715129a835f14fa18d6d3e20b73d6abb3d25c3aba905755c7bdafb2e0244489";

interface StoredAdminSession {
  email: string;
  mode: "master_password" | "supabase";
  issuedAt: number;
  expiresAt: number;
}

interface LoginGuardState {
  failures: number;
  lockedUntil: number;
}

interface AdminAuthContextValue {
  isAdmin: boolean;
  authChecked: boolean;
  adminEmail: string;
  isSupabaseMode: boolean;
  lockedSecondsLeft: number;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithSupabase: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

function getAllowedAdminEmails(): Set<string> {
  const raw = (import.meta.env.VITE_ADMIN_WHITELIST_EMAILS as string | undefined) || "";
  const extra = raw
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return new Set([...DEFAULT_ADMIN_WHITELIST, ...extra]);
}

function getExpectedMasterHash(): string {
  const envHash = (import.meta.env.VITE_ADMIN_MASTER_HASH as string | undefined) || "";
  return (envHash.trim() || DEFAULT_MASTER_HASH).toLowerCase();
}

/** Pure-JS SHA-256 fallback for non-HTTPS LAN origins where crypto.subtle is unavailable */
function sha256Fallback(message: string): string {
  const utf8 = new TextEncoder().encode(message);
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);
  const H = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);
  const bitLen = utf8.length * 8;
  const paddedLen = Math.ceil((utf8.length + 9) / 64) * 64;
  const buf = new Uint8Array(paddedLen);
  buf.set(utf8);
  buf[utf8.length] = 0x80;
  const view = new DataView(buf.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  const W = new Uint32Array(64);
  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) W[i] = view.getUint32(offset + i * 4, false);
    for (let i = 16; i < 64; i++) {
      const s0 = ((W[i - 15] >>> 7) | (W[i - 15] << 25)) ^ ((W[i - 15] >>> 18) | (W[i - 15] << 14)) ^ (W[i - 15] >>> 3);
      const s1 = ((W[i - 2] >>> 17) | (W[i - 2] << 15)) ^ ((W[i - 2] >>> 19) | (W[i - 2] << 13)) ^ (W[i - 2] >>> 10);
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
    }
    let a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
    for (let i = 0; i < 64; i++) {
      const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + K[i] + W[i]) >>> 0;
      const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0;
      d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
  }
  return Array.from(H)
    .map((x) => x.toString(16).padStart(8, "0"))
    .join("");
}

async function computeSha256Hex(input: string): Promise<string> {
  if (typeof crypto !== "undefined" && crypto.subtle) {
    try {
      const bytes = new TextEncoder().encode(input);
      const digest = await crypto.subtle.digest("SHA-256", bytes);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    } catch {
      // fall through to JS implementation
    }
  }
  return sha256Fallback(input);
}

function readVerifiedSession(): StoredAdminSession | null {
  if (typeof window === "undefined") return null;
  try {
    // Always purge legacy unauthenticated session key
    window.sessionStorage.removeItem(LEGACY_SESSION_KEY);
    const raw = window.sessionStorage.getItem(ADMIN_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredAdminSession;
    if (!parsed?.email || typeof parsed.expiresAt !== "number") {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
      return null;
    }
    if (parsed.expiresAt <= Date.now()) {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
      return null;
    }
    if (!getAllowedAdminEmails().has(parsed.email.toLowerCase())) {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function readLoginGuard(): LoginGuardState {
  if (typeof window === "undefined") return { failures: 0, lockedUntil: 0 };
  try {
    const raw = window.sessionStorage.getItem(LOGIN_GUARD_KEY);
    if (!raw) return { failures: 0, lockedUntil: 0 };
    const parsed = JSON.parse(raw) as LoginGuardState;
    return {
      failures: Number(parsed?.failures) || 0,
      lockedUntil: Number(parsed?.lockedUntil) || 0,
    };
  } catch {
    return { failures: 0, lockedUntil: 0 };
  }
}

function writeLoginGuard(state: LoginGuardState) {
  try {
    window.sessionStorage.setItem(LOGIN_GUARD_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [authChecked, setAuthChecked] = useState(!isSupabaseConfigured);
  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    if (isSupabaseConfigured) return false;
    return Boolean(readVerifiedSession());
  });
  const [adminEmail, setAdminEmail] = useState<string>(() => {
    if (isSupabaseConfigured) return "";
    return readVerifiedSession()?.email || "";
  });
  const [lockedSecondsLeft, setLockedSecondsLeft] = useState<number>(() => {
    const g = readLoginGuard();
    return g.lockedUntil > Date.now() ? Math.ceil((g.lockedUntil - Date.now()) / 1000) : 0;
  });

  // Countdown timer when brute-force lockout is active
  useEffect(() => {
    if (lockedSecondsLeft <= 0) return;
    const id = window.setInterval(() => {
      const g = readLoginGuard();
      const left = g.lockedUntil > Date.now() ? Math.ceil((g.lockedUntil - Date.now()) / 1000) : 0;
      setLockedSecondsLeft(left);
      if (left <= 0) {
        writeLoginGuard({ failures: 0, lockedUntil: 0 });
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [lockedSecondsLeft]);

  // Periodically check session expiry in master-password mode
  useEffect(() => {
    if (isSupabaseConfigured || !isAdmin) return;
    const id = window.setInterval(() => {
      const session = readVerifiedSession();
      if (!session) {
        setIsAdmin(false);
        setAdminEmail("");
      }
    }, 60 * 1000);
    return () => window.clearInterval(id);
  }, [isAdmin]);

  useEffect(() => {
    const client = supabase;
    if (!client) {
      setAuthChecked(true);
      return;
    }

    let active = true;
    const verifyUser = async (user: { id: string; email?: string } | null) => {
      if (!active) return;
      if (!user) {
        setIsAdmin(false);
        setAdminEmail("");
        setAuthChecked(true);
        return;
      }

      const envWhitelist = (import.meta.env.VITE_ADMIN_WHITELIST_EMAILS as string | undefined) || "";
      if (envWhitelist.trim() && user.email) {
        const allowed = getAllowedAdminEmails();
        if (!allowed.has(user.email.toLowerCase())) {
          setIsAdmin(false);
          setAdminEmail("");
          setAuthChecked(true);
          return;
        }
      }

      // Verify membership in admin_users table (RLS enforces self/admin read)
      const { data, error } = await client
        .from("admin_users")
        .select("user_id, role")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!active) return;
      if (!error && data) {
        setIsAdmin(true);
        setAdminEmail(user.email || "");
      } else {
        setIsAdmin(false);
        setAdminEmail("");
      }
      setAuthChecked(true);
    };

    client.auth.getSession().then(({ data }) => {
      verifyUser(data.session?.user ?? null);
    });

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, session) => {
      verifyUser(session?.user ?? null);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const assertNotLocked = () => {
    const guard = readLoginGuard();
    if (guard.lockedUntil > Date.now()) {
      const secs = Math.ceil((guard.lockedUntil - Date.now()) / 1000);
      setLockedSecondsLeft(secs);
      throw new Error(
        `보안을 위해 로그인이 일시 잠겼습니다. ${secs}초 후 다시 시도해 주세요.`,
      );
    }
  };

  const recordFailure = () => {
    const guard = readLoginGuard();
    const nextFailures = guard.failures + 1;
    if (nextFailures >= MAX_FAILED_ATTEMPTS) {
      const lockedUntil = Date.now() + LOCKOUT_MS;
      writeLoginGuard({ failures: nextFailures, lockedUntil });
      setLockedSecondsLeft(Math.ceil(LOCKOUT_MS / 1000));
      return MAX_FAILED_ATTEMPTS - nextFailures;
    }
    writeLoginGuard({ failures: nextFailures, lockedUntil: 0 });
    return MAX_FAILED_ATTEMPTS - nextFailures;
  };

  const signInWithSupabase = useCallback(async (email: string, password: string) => {
    assertNotLocked();
    if (!supabase) {
      throw new Error("Supabase 환경변수가 설정되어 있지 않습니다.");
    }
    const normalizedEmail = email.trim().toLowerCase();
    const envWhitelist = (import.meta.env.VITE_ADMIN_WHITELIST_EMAILS as string | undefined) || "";
    if (envWhitelist.trim() && !getAllowedAdminEmails().has(normalizedEmail)) {
      recordFailure();
      throw new Error("허가된 관리자 화이트리스트 계정이 아닙니다.");
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    });
    if (error) {
      const remaining = recordFailure();
      throw new Error(
        remaining > 0
          ? `이메일 또는 비밀번호가 올바르지 않습니다. (남은 시도 ${remaining}회)`
          : "로그인 시도 횟수를 초과하여 60초간 잠겼습니다.",
      );
    }

    if (data.user) {
      const { data: adminRow } = await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", data.user.id)
        .maybeSingle();
      if (!adminRow) {
        await supabase.auth.signOut();
        recordFailure();
        throw new Error("운영진 권한(admin_users)이 등록되지 않은 계정입니다.");
      }
      writeLoginGuard({ failures: 0, lockedUntil: 0 });
      setLockedSecondsLeft(0);
      setIsAdmin(true);
      setAdminEmail(data.user.email || normalizedEmail);
    }
  }, []);

  const signIn = useCallback(
    async (email: string, password: string) => {
      if (isSupabaseConfigured) {
        await signInWithSupabase(email, password);
        return;
      }

      assertNotLocked();
      const normalizedEmail = email.trim().toLowerCase();
      const allowed = getAllowedAdminEmails();
      const passwordHash = await computeSha256Hex(password);
      const expectedHash = getExpectedMasterHash();

      if (!allowed.has(normalizedEmail) || passwordHash !== expectedHash) {
        const remaining = recordFailure();
        throw new Error(
          remaining > 0
            ? `관리자 계정 또는 마스터 비밀번호가 일치하지 않습니다. (남은 시도 ${remaining}회)`
            : "로그인 시도 횟수를 초과하여 60초간 잠겼습니다.",
        );
      }

      const now = Date.now();
      const session: StoredAdminSession = {
        email: normalizedEmail,
        mode: "master_password",
        issuedAt: now,
        expiresAt: now + SESSION_TTL_MS,
      };
      try {
        window.sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(session));
        window.sessionStorage.removeItem(LEGACY_SESSION_KEY);
      } catch {
        // ignore storage errors
      }
      writeLoginGuard({ failures: 0, lockedUntil: 0 });
      setLockedSecondsLeft(0);
      setIsAdmin(true);
      setAdminEmail(normalizedEmail);
    },
    [signInWithSupabase],
  );

  const signOut = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    try {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
      window.sessionStorage.removeItem(LEGACY_SESSION_KEY);
    } catch {
      // ignore
    }
    setIsAdmin(false);
    setAdminEmail("");
  }, []);

  return (
    <AdminAuthContext.Provider
      value={{
        isAdmin,
        authChecked,
        adminEmail,
        isSupabaseMode: isSupabaseConfigured,
        lockedSecondsLeft,
        signIn,
        signInWithSupabase,
        signOut,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error("useAdminAuth must be used within an AdminAuthProvider");
  }
  return ctx;
}
