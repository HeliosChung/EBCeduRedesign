/**
 * Device-bound WebAuthn Platform Authenticator (Fingerprint / Face ID / Lock Pattern / PIN).
 * Allows an admin who has already completed a verified email+password login on this device
 * to re-authenticate in 1 tap using the OS built-in biometric/screen-lock prompt.
 */

import {
  ADMIN_PASSKEY_STORAGE_KEY,
  resolveAdminWhitelistEntry,
  type AdminRole,
} from "@/lib/admin-security";

export interface StoredDevicePasskey {
  credentialIdB64: string;
  email: string;
  role: AdminRole;
  deviceLabel: string;
  registeredAt: string;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToBytes(b64url: string): Uint8Array {
  const padded = b64url.replace(/-/g, "+").replace(/_/g, "/") + "==".slice(0, (4 - (b64url.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function randomChallenge(length = 32): Uint8Array {
  const buf = new Uint8Array(length);
  crypto.getRandomValues(buf);
  return buf;
}

export async function isPlatformPasskeySupported(): Promise<boolean> {
  if (
    typeof window === "undefined" ||
    typeof navigator === "undefined" ||
    !window.PublicKeyCredential ||
    !navigator.credentials
  ) {
    return false;
  }
  try {
    if (typeof window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable === "function") {
      return await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
    }
    return false;
  } catch {
    return false;
  }
}

export function readStoredDevicePasskey(): StoredDevicePasskey | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(ADMIN_PASSKEY_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredDevicePasskey;
    if (!parsed?.credentialIdB64 || !parsed?.email) return null;
    // Ensure stored passkey still belongs to the 2-admin whitelist
    const entry = resolveAdminWhitelistEntry(parsed.email);
    if (!entry) return null;
    return { ...parsed, role: entry.role };
  } catch {
    return null;
  }
}

export function clearStoredDevicePasskey(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(ADMIN_PASSKEY_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

function detectDeviceLabel(): string {
  if (typeof navigator === "undefined") return "등록 기기";
  const ua = navigator.userAgent || "";
  if (/iPhone/i.test(ua)) return "iPhone (Face ID / Touch ID)";
  if (/iPad/i.test(ua)) return "iPad (생체인증)";
  if (/Android/i.test(ua)) return "Android 스마트폰 (지문·패턴)";
  if (/Mac/i.test(ua)) return "Mac (Touch ID)";
  if (/Windows/i.test(ua)) return "Windows (Hello 지문·PIN)";
  return "본 기기 생체·잠금 인증";
}

export async function registerDevicePasskey(
  email: string,
  role: AdminRole,
): Promise<StoredDevicePasskey> {
  const supported = await isPlatformPasskeySupported();
  if (!supported) {
    throw new Error(
      "현재 브라우저 또는 기기에서 지문·얼굴·패턴 인증(WebAuthn)을 지원하지 않습니다. HTTPS 외부 브라우저(크롬·사파리)에서 시도해 주세요.",
    );
  }

  const normalizedEmail = email.trim().toLowerCase();
  const userIdBytes = new TextEncoder().encode(`ebc-admin:${normalizedEmail}`);
  const rpId = window.location.hostname;

  const credential = (await navigator.credentials.create({
    publicKey: {
      challenge: randomChallenge(32) as BufferSource,
      rp: {
        name: "이비씨에듀(EBC Edu) 관리자",
        id: rpId,
      },
      user: {
        id: userIdBytes as BufferSource,
        name: normalizedEmail,
        displayName: `EBCedu 관리자 (${normalizedEmail})`,
      },
      pubKeyCredParams: [
        { type: "public-key", alg: -7 }, // ES256
        { type: "public-key", alg: -257 }, // RS256
      ],
      authenticatorSelection: {
        authenticatorAttachment: "platform",
        userVerification: "required",
        residentKey: "preferred",
      },
      timeout: 60000,
      attestation: "none",
    },
  })) as PublicKeyCredential | null;

  if (!credential) {
    throw new Error("기기 인증 등록이 취소되었습니다.");
  }

  const stored: StoredDevicePasskey = {
    credentialIdB64: bytesToBase64Url(new Uint8Array(credential.rawId)),
    email: normalizedEmail,
    role,
    deviceLabel: detectDeviceLabel(),
    registeredAt: new Date().toISOString(),
  };

  window.localStorage.setItem(ADMIN_PASSKEY_STORAGE_KEY, JSON.stringify(stored));
  return stored;
}

export async function authenticateWithDevicePasskey(): Promise<StoredDevicePasskey> {
  const stored = readStoredDevicePasskey();
  if (!stored) {
    throw new Error("이 기기에 등록된 지문·패턴 간편 로그인 정보가 없습니다.");
  }

  const entry = resolveAdminWhitelistEntry(stored.email);
  if (!entry) {
    clearStoredDevicePasskey();
    throw new Error("허용된 2인 관리자 화이트리스트에 없는 계정입니다.");
  }

  const supported = await isPlatformPasskeySupported();
  if (!supported) {
    throw new Error("현재 브라우저에서 기기 생체·패턴 인증을 사용할 수 없습니다.");
  }

  const assertion = (await navigator.credentials.get({
    publicKey: {
      challenge: randomChallenge(32) as BufferSource,
      rpId: window.location.hostname,
      allowCredentials: [
        {
          id: base64UrlToBytes(stored.credentialIdB64) as BufferSource,
          type: "public-key",
          transports: ["internal"],
        },
      ],
      userVerification: "required",
      timeout: 60000,
    },
  })) as PublicKeyCredential | null;

  if (!assertion) {
    throw new Error("기기 본인 확인이 완료되지 않았습니다.");
  }

  return { ...stored, role: entry.role };
}
