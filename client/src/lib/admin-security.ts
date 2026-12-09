/**
 * Shared security policy constants & session verifier for 2-admin RBAC.
 * IMPORTANT: Never hardcode admin emails or master password hashes in source code.
 * All allowed admin identities and hashes MUST come exclusively from environment variables.
 */

export const ADMIN_SESSION_STORAGE_KEY = "ebc_admin_verified_session_v3";
export const LEGACY_SESSION_KEYS = [
  "ebc_local_admin_session",
  "ebc_admin_verified_session_v2",
] as const;
export const ADMIN_LOGIN_GUARD_KEY = "ebc_admin_login_guard_v2";
export const ADMIN_PASSKEY_STORAGE_KEY = "ebc_admin_passkey_v1";

export const MAX_ADMIN_ACCOUNTS = 2;
export const MAX_FAILED_ATTEMPTS = 5;
export const LOCKOUT_MS = 5 * 60 * 1000; // 5 minutes
export const IDLE_TIMEOUT_MS = 2 * 60 * 60 * 1000; // 2 hours inactivity auto-logout
export const MAX_SESSION_LIFETIME_MS = 8 * 60 * 60 * 1000; // 8 hours hard cap

export type AdminRole = "super_admin" | "admin";

export interface AllowedAdminEntry {
  email: string;
  role: AdminRole;
  roleLabel: string;
}

export interface StoredAdminSession {
  email: string;
  role: AdminRole;
  mode: "supabase" | "master_password" | "passkey";
  issuedAt: number;
  lastActivityAt: number;
  expiresAt: number;
}

export function getEnvAdminRoster(): AllowedAdminEntry[] {
  const superAdminEnv = ((import.meta.env.VITE_SUPER_ADMIN_EMAIL as string | undefined) || "")
    .trim()
    .toLowerCase();
  const techAdminEnv = ((import.meta.env.VITE_TECH_ADMIN_EMAIL as string | undefined) || "")
    .trim()
    .toLowerCase();
  const listEnv = ((import.meta.env.VITE_ADMIN_EMAILS as string | undefined) || "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  const orderedEmails: string[] = [];
  if (superAdminEnv) orderedEmails.push(superAdminEnv);
  if (techAdminEnv && !orderedEmails.includes(techAdminEnv)) orderedEmails.push(techAdminEnv);
  for (const email of listEnv) {
    if (!orderedEmails.includes(email)) orderedEmails.push(email);
  }

  // Strictly cap to at most 2 administrator accounts
  const capped = orderedEmails.slice(0, MAX_ADMIN_ACCOUNTS);
  return capped.map((email, idx) => {
    const isSuper = superAdminEnv ? email === superAdminEnv : idx === 0;
    return {
      email,
      role: isSuper ? "super_admin" : "admin",
      roleLabel: isSuper ? "최고 총괄 관리자" : "프로그램·기술 운영 관리자",
    };
  });
}

export function resolveAdminWhitelistEntry(email: string): AllowedAdminEntry | null {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return null;
  const roster = getEnvAdminRoster();
  return roster.find((entry) => entry.email === normalized) || null;
}

export function getEnvMasterPasswordHash(): string {
  return ((import.meta.env.VITE_ADMIN_MASTER_HASH as string | undefined) || "")
    .trim()
    .toLowerCase();
}

export function readVerifiedAdminSession(): StoredAdminSession | null {
  if (typeof window === "undefined") return null;
  try {
    for (const legacyKey of LEGACY_SESSION_KEYS) {
      window.sessionStorage.removeItem(legacyKey);
    }
    const raw = window.sessionStorage.getItem(ADMIN_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredAdminSession;
    const now = Date.now();
    if (
      !parsed?.email ||
      typeof parsed.expiresAt !== "number" ||
      typeof parsed.lastActivityAt !== "number"
    ) {
      window.sessionStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
      return null;
    }
    // Check hard lifetime & 2-hour idle timeout
    if (parsed.expiresAt <= now || now - parsed.lastActivityAt >= IDLE_TIMEOUT_MS) {
      window.sessionStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
      return null;
    }
    // Re-validate against 2-admin env whitelist when configured
    const roster = getEnvAdminRoster();
    if (roster.length > 0 && !roster.some((a) => a.email === parsed.email.toLowerCase())) {
      window.sessionStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function hasVerifiedClientAdminSession(): boolean {
  return Boolean(readVerifiedAdminSession());
}
