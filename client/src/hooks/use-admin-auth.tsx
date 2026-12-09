import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  type ReactNode,
} from "react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import {
  ADMIN_SESSION_STORAGE_KEY,
  LEGACY_SESSION_KEYS,
  ADMIN_LOGIN_GUARD_KEY,
  MAX_FAILED_ATTEMPTS,
  LOCKOUT_MS,
  IDLE_TIMEOUT_MS,
  MAX_SESSION_LIFETIME_MS,
  getEnvAdminRoster,
  resolveAdminWhitelistEntry,
  getEnvMasterPasswordHash,
  readVerifiedAdminSession,
  type AdminRole,
  type AllowedAdminEntry,
  type StoredAdminSession,
} from "@/lib/admin-security";
import {
  isPlatformPasskeySupported,
  readStoredDevicePasskey,
  registerDevicePasskey,
  authenticateWithDevicePasskey,
  clearStoredDevicePasskey,
  type StoredDevicePasskey,
} from "@/lib/webauthn-passkey";
import { useToast } from "@/hooks/use-toast";

interface LoginGuardState {
  failures: number;
  lockedUntil: number;
}

interface AdminAuthContextValue {
  isAdmin: boolean;
  authChecked: boolean;
  adminEmail: string;
  adminRole: AdminRole | null;
  adminRoleLabel: string;
  canManageAdmins: boolean;
  isSupabaseMode: boolean;
  isAuthConfigured: boolean;
  allowedRoster: AllowedAdminEntry[];
  lockedSecondsLeft: number;
  passkeySupported: boolean;
  registeredPasskey: StoredDevicePasskey | null;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithPasskey: () => Promise<void>;
  enablePasskeyOnThisDevice: () => Promise<StoredDevicePasskey>;
  removePasskeyOnThisDevice: () => void;
  signOut: (reason?: string) => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

/** Pure-JS SHA-256 fallback for non-HTTPS origins where crypto.subtle is unavailable */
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
      // fall through
    }
  }
  return sha256Fallback(input);
}

/** Persist 5-minute lockout in localStorage so page refresh / tab reopen cannot reset it */
function readLoginGuard(): LoginGuardState {
  if (typeof window === "undefined") return { failures: 0, lockedUntil: 0 };
  try {
    const raw = window.localStorage.getItem(ADMIN_LOGIN_GUARD_KEY);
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
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ADMIN_LOGIN_GUARD_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

function writeVerifiedSession(session: StoredAdminSession) {
  try {
    for (const k of LEGACY_SESSION_KEYS) {
      window.sessionStorage.removeItem(k);
    }
    window.sessionStorage.setItem(ADMIN_SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // ignore
  }
}

function clearVerifiedSession() {
  try {
    window.sessionStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
    for (const k of LEGACY_SESSION_KEYS) {
      window.sessionStorage.removeItem(k);
    }
  } catch {
    // ignore
  }
}

function formatRoleLabel(role: AdminRole | null): string {
  if (role === "super_admin") return "최고 총괄 관리자";
  if (role === "admin") return "프로그램·기술 운영 관리자";
  return "";
}

function formatLockRemaining(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m}분 ${s}초` : `${s}초`;
}

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  const allowedRoster = getEnvAdminRoster();
  const expectedMasterHash = getEnvMasterPasswordHash();
  const isAuthConfigured = isSupabaseConfigured
    ? true
    : allowedRoster.length > 0 && Boolean(expectedMasterHash);

  const initialSession = !isSupabaseConfigured ? readVerifiedAdminSession() : null;

  const [authChecked, setAuthChecked] = useState(!isSupabaseConfigured);
  const [isAdmin, setIsAdmin] = useState<boolean>(Boolean(initialSession));
  const [adminEmail, setAdminEmail] = useState<string>(initialSession?.email || "");
  const [adminRole, setAdminRole] = useState<AdminRole | null>(initialSession?.role || null);
  const [lockedSecondsLeft, setLockedSecondsLeft] = useState<number>(() => {
    const g = readLoginGuard();
    return g.lockedUntil > Date.now() ? Math.ceil((g.lockedUntil - Date.now()) / 1000) : 0;
  });
  const [passkeySupported, setPasskeySupported] = useState(false);
  const [registeredPasskey, setRegisteredPasskey] = useState<StoredDevicePasskey | null>(() =>
    readStoredDevicePasskey(),
  );

  const lastActivityWriteRef = useRef<number>(Date.now());

  // Detect WebAuthn platform authenticator capability (fingerprint / Face ID / lock pattern)
  useEffect(() => {
    let active = true;
    isPlatformPasskeySupported().then((ok) => {
      if (active) setPasskeySupported(ok);
    });
    return () => {
      active = false;
    };
  }, []);

  const signOut = useCallback(
    async (reason?: string) => {
      if (supabase) {
        await supabase.auth.signOut();
      }
      clearVerifiedSession();
      setIsAdmin(false);
      setAdminEmail("");
      setAdminRole(null);
      if (reason) {
        toast({
          title: "자동 로그아웃 안내",
          description: reason,
        });
      }
    },
    [toast],
  );

  // Lockout countdown ticker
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

  // 2-hour inactivity auto-logout & activity tracker (applies to BOTH Supabase & master/passkey modes)
  useEffect(() => {
    if (!isAdmin) return;

    const touchActivity = () => {
      const now = Date.now();
      // Throttle sessionStorage writes to once every 15s
      if (now - lastActivityWriteRef.current < 15000) return;
      lastActivityWriteRef.current = now;
      const existing = readVerifiedAdminSession();
      if (existing) {
        writeVerifiedSession({ ...existing, lastActivityAt: now });
      } else if (adminEmail && adminRole) {
        writeVerifiedSession({
          email: adminEmail,
          role: adminRole,
          mode: isSupabaseConfigured ? "supabase" : "master_password",
          issuedAt: now,
          lastActivityAt: now,
          expiresAt: now + MAX_SESSION_LIFETIME_MS,
        });
      }
    };

    const checkInactivity = () => {
      const session = readVerifiedAdminSession();
      if (!session) {
        void signOut("2시간 이상 미활동으로 보안을 위해 자동 로그아웃되었습니다.");
        return;
      }
      if (Date.now() - session.lastActivityAt >= IDLE_TIMEOUT_MS) {
        void signOut("2시간 이상 미활동으로 보안을 위해 자동 로그아웃되었습니다.");
      }
    };

    const events: Array<keyof WindowEventMap> = ["pointerdown", "keydown", "scroll", "touchstart"];
    for (const ev of events) {
      window.addEventListener(ev, touchActivity, { passive: true });
    }
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        checkInactivity();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    const intervalId = window.setInterval(checkInactivity, 30 * 1000);

    return () => {
      for (const ev of events) {
        window.removeEventListener(ev, touchActivity);
      }
      document.removeEventListener("visibilitychange", onVisibility);
      window.clearInterval(intervalId);
    };
  }, [isAdmin, adminEmail, adminRole, signOut]);

  // Supabase Auth session synchronization (strictly verified against 2-admin admin_users + env whitelist)
  useEffect(() => {
    const client = supabase;
    if (!client) {
      setAuthChecked(true);
      return;
    }

    let active = true;
    const verifyUser = async (user: { id: string; email?: string } | null) => {
      if (!active) return;
      if (!user || !user.email) {
        clearVerifiedSession();
        setIsAdmin(false);
        setAdminEmail("");
        setAdminRole(null);
        setAuthChecked(true);
        return;
      }

      const roster = getEnvAdminRoster();
      const whitelistEntry = resolveAdminWhitelistEntry(user.email);
      if (roster.length > 0 && !whitelistEntry) {
        await client.auth.signOut();
        clearVerifiedSession();
        setIsAdmin(false);
        setAdminEmail("");
        setAdminRole(null);
        setAuthChecked(true);
        return;
      }

      const { data, error } = await client
        .from("admin_users")
        .select("user_id, role, is_active")
        .eq("user_id", user.id)
        .eq("is_active", true)
        .maybeSingle();

      if (!active) return;
      if (!error && data) {
        const dbRole: AdminRole = data.role === "super_admin" ? "super_admin" : "admin";
        const resolvedRole: AdminRole = whitelistEntry?.role || dbRole;
        const now = Date.now();
        writeVerifiedSession({
          email: user.email.toLowerCase(),
          role: resolvedRole,
          mode: "supabase",
          issuedAt: now,
          lastActivityAt: now,
          expiresAt: now + MAX_SESSION_LIFETIME_MS,
        });
        setIsAdmin(true);
        setAdminEmail(user.email.toLowerCase());
        setAdminRole(resolvedRole);
      } else {
        await client.auth.signOut();
        clearVerifiedSession();
        setIsAdmin(false);
        setAdminEmail("");
        setAdminRole(null);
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
        `비밀번호 5회 오류로 로그인이 잠겼습니다. ${formatLockRemaining(secs)} 후 다시 시도해 주세요.`,
      );
    }
  };

  const recordFailure = (): number => {
    const guard = readLoginGuard();
    const nextFailures = guard.failures + 1;
    if (nextFailures >= MAX_FAILED_ATTEMPTS) {
      const lockedUntil = Date.now() + LOCKOUT_MS;
      writeLoginGuard({ failures: nextFailures, lockedUntil });
      setLockedSecondsLeft(Math.ceil(LOCKOUT_MS / 1000));
      return 0;
    }
    writeLoginGuard({ failures: nextFailures, lockedUntil: 0 });
    return MAX_FAILED_ATTEMPTS - nextFailures;
  };

  const signIn = useCallback(async (email: string, password: string) => {
    assertNotLocked();
    const normalizedEmail = email.trim().toLowerCase();
    const roster = getEnvAdminRoster();
    const whitelistEntry = resolveAdminWhitelistEntry(normalizedEmail);

    if (isSupabaseConfigured && supabase) {
      if (roster.length > 0 && !whitelistEntry) {
        const remaining = recordFailure();
        throw new Error(
          remaining > 0
            ? `허가된 2인 관리자 계정이 아닙니다. (남은 시도 ${remaining}회)`
            : "5회 연속 실패하여 5분간 로그인이 잠겼습니다.",
        );
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });
      if (error || !data.user) {
        const remaining = recordFailure();
        throw new Error(
          remaining > 0
            ? `관리자 이메일 또는 비밀번호가 올바르지 않습니다. (남은 시도 ${remaining}회)`
            : "5회 연속 실패하여 5분간 로그인이 잠겼습니다.",
        );
      }

      const { data: adminRow } = await supabase
        .from("admin_users")
        .select("user_id, role, is_active")
        .eq("user_id", data.user.id)
        .eq("is_active", true)
        .maybeSingle();

      if (!adminRow) {
        await supabase.auth.signOut();
        const remaining = recordFailure();
        throw new Error(
          remaining > 0
            ? `운영진 화이트리스트(admin_users)에 등록되지 않은 계정입니다. (남은 시도 ${remaining}회)`
            : "5회 연속 실패하여 5분간 로그인이 잠겼습니다.",
        );
      }

      const resolvedRole: AdminRole =
        adminRow.role === "super_admin" ? "super_admin" : whitelistEntry?.role || "admin";
      const now = Date.now();
      writeVerifiedSession({
        email: normalizedEmail,
        role: resolvedRole,
        mode: "supabase",
        issuedAt: now,
        lastActivityAt: now,
        expiresAt: now + MAX_SESSION_LIFETIME_MS,
      });
      writeLoginGuard({ failures: 0, lockedUntil: 0 });
      setLockedSecondsLeft(0);
      setIsAdmin(true);
      setAdminEmail(normalizedEmail);
      setAdminRole(resolvedRole);
      return;
    }

    // Strict env-only master password verification (NO hardcoded credentials, NO one-click bypass)
    const masterHash = getEnvMasterPasswordHash();
    if (roster.length === 0 || !masterHash) {
      throw new Error(
        "관리자 보안 환경변수(VITE_ADMIN_EMAILS, VITE_ADMIN_MASTER_HASH)가 설정되지 않아 로그인이 차단되었습니다.",
      );
    }

    const inputHash = await computeSha256Hex(password);
    if (!whitelistEntry || inputHash !== masterHash) {
      const remaining = recordFailure();
      throw new Error(
        remaining > 0
          ? `허가된 2인 관리자 계정 또는 비밀번호가 일치하지 않습니다. (남은 시도 ${remaining}회)`
          : "비밀번호 5회 연속 오류로 5분간 로그인이 잠겼습니다.",
      );
    }

    const now = Date.now();
    writeVerifiedSession({
      email: whitelistEntry.email,
      role: whitelistEntry.role,
      mode: "master_password",
      issuedAt: now,
      lastActivityAt: now,
      expiresAt: now + MAX_SESSION_LIFETIME_MS,
    });
    writeLoginGuard({ failures: 0, lockedUntil: 0 });
    setLockedSecondsLeft(0);
    setIsAdmin(true);
    setAdminEmail(whitelistEntry.email);
    setAdminRole(whitelistEntry.role);
  }, []);

  const signInWithPasskey = useCallback(async () => {
    assertNotLocked();
    if (!isAuthConfigured) {
      throw new Error("관리자 보안 환경변수가 설정되어 있지 않습니다.");
    }
    const verified = await authenticateWithDevicePasskey();
    const now = Date.now();
    writeVerifiedSession({
      email: verified.email,
      role: verified.role,
      mode: "passkey",
      issuedAt: now,
      lastActivityAt: now,
      expiresAt: now + MAX_SESSION_LIFETIME_MS,
    });
    writeLoginGuard({ failures: 0, lockedUntil: 0 });
    setLockedSecondsLeft(0);
    setIsAdmin(true);
    setAdminEmail(verified.email);
    setAdminRole(verified.role);
  }, [isAuthConfigured]);

  const enablePasskeyOnThisDevice = useCallback(async () => {
    if (!isAdmin || !adminEmail || !adminRole) {
      throw new Error("먼저 이메일·비밀번호로 관리자 로그인을 완료해 주세요.");
    }
    const stored = await registerDevicePasskey(adminEmail, adminRole);
    setRegisteredPasskey(stored);
    return stored;
  }, [isAdmin, adminEmail, adminRole]);

  const removePasskeyOnThisDevice = useCallback(() => {
    clearStoredDevicePasskey();
    setRegisteredPasskey(null);
  }, []);

  return (
    <AdminAuthContext.Provider
      value={{
        isAdmin,
        authChecked,
        adminEmail,
        adminRole,
        adminRoleLabel: formatRoleLabel(adminRole),
        canManageAdmins: adminRole === "super_admin",
        isSupabaseMode: isSupabaseConfigured,
        isAuthConfigured,
        allowedRoster,
        lockedSecondsLeft,
        passkeySupported,
        registeredPasskey,
        signIn,
        signInWithPasskey,
        enablePasskeyOnThisDevice,
        removePasskeyOnThisDevice,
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
