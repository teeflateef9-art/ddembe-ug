const PBKDF2_ITERATIONS = 120000;
const LOCKOUT_STORAGE_KEY = 'ddembe_pin_lockout_v1';

interface LockoutState {
  attempts: number;
  lockedUntil: number;
}

export function generateSalt(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length || a.length === 0) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Strengthened PIN derivation using PBKDF2-HMAC-SHA-256 (120,000 iterations).
 */
export async function hashPin(pin: string, salt: string): Promise<string> {
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey(
    'raw',
    enc.encode(pin),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );
  const derived = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: enc.encode(`ddembe:${salt}`),
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    baseKey,
    256
  );
  return bytesToHex(new Uint8Array(derived));
}

async function legacyHashPinSha256(pin: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${pin}`);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return bytesToHex(new Uint8Array(hashBuffer));
}

/**
 * Constant-time verification with automatic legacy SHA-256 backward compatibility.
 */
export async function verifyPinMatch(
  pin: string,
  salt: string,
  storedHash: string,
  algo?: 'pbkdf2-sha256' | 'sha256'
): Promise<{ matched: boolean; needsUpgrade: boolean }> {
  if (algo === 'pbkdf2-sha256') {
    const candidate = await hashPin(pin, salt);
    return { matched: timingSafeEqualHex(candidate, storedHash), needsUpgrade: false };
  }
  const legacyCandidate = await legacyHashPinSha256(pin, salt);
  if (timingSafeEqualHex(legacyCandidate, storedHash)) {
    return { matched: true, needsUpgrade: true };
  }
  const pbkdf2Candidate = await hashPin(pin, salt);
  return { matched: timingSafeEqualHex(pbkdf2Candidate, storedHash), needsUpgrade: false };
}

export function getPinLockoutState(): LockoutState {
  try {
    const raw = localStorage.getItem(LOCKOUT_STORAGE_KEY);
    if (!raw) return { attempts: 0, lockedUntil: 0 };
    const parsed = JSON.parse(raw) as Partial<LockoutState>;
    const attempts = Number.isFinite(parsed.attempts) ? Math.max(0, Number(parsed.attempts)) : 0;
    const lockedUntil = Number.isFinite(parsed.lockedUntil) ? Math.max(0, Number(parsed.lockedUntil)) : 0;
    return { attempts, lockedUntil };
  } catch {
    return { attempts: 0, lockedUntil: 0 };
  }
}

export function recordFailedPinAttempt(): LockoutState {
  const curr = getPinLockoutState();
  const attempts = curr.attempts + 1;
  let cooldownMs = 0;
  if (attempts >= 10) {
    cooldownMs = 5 * 60 * 1000;
  } else if (attempts >= 7) {
    cooldownMs = 2 * 60 * 1000;
  } else if (attempts >= 5) {
    cooldownMs = 30 * 1000;
  }
  const next: LockoutState = {
    attempts,
    lockedUntil: cooldownMs > 0 ? Date.now() + cooldownMs : 0,
  };
  try {
    localStorage.setItem(LOCKOUT_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export function clearPinLockout(): void {
  try {
    localStorage.removeItem(LOCKOUT_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

/**
 * Validates external URLs strictly against http/https to prevent javascript:/data: injection.
 */
export function sanitizeExternalUrl(raw?: string): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function bufferToBase64Url(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToUint8(base64Url: string): Uint8Array {
  const padded = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + '='.repeat(padLen));
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

export async function isPlatformBiometricAvailable(): Promise<boolean> {
  if (
    typeof window === 'undefined' ||
    !window.PublicKeyCredential ||
    typeof PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable !== 'function'
  ) {
    return false;
  }
  try {
    return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
  } catch {
    return false;
  }
}

export async function registerBiometricCredential(userLabel = 'Ddembe User'): Promise<string | null> {
  try {
    const challenge = new Uint8Array(32);
    crypto.getRandomValues(challenge);
    const userId = new Uint8Array(16);
    crypto.getRandomValues(userId);

    const credential = (await navigator.credentials.create({
      publicKey: {
        challenge,
        rp: {
          name: 'Ddembe — Uganda yaffe',
        },
        user: {
          id: userId,
          name: userLabel,
          displayName: userLabel,
        },
        pubKeyCredParams: [
          { type: 'public-key', alg: -7 },
          { type: 'public-key', alg: -257 },
        ],
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          userVerification: 'required',
        },
        timeout: 60000,
      },
    })) as PublicKeyCredential | null;

    if (!credential) return null;
    return bufferToBase64Url(credential.rawId);
  } catch {
    return null;
  }
}

export async function verifyBiometricCredential(credentialId: string): Promise<boolean> {
  try {
    const challenge = new Uint8Array(32);
    crypto.getRandomValues(challenge);
    const rawIdBytes = base64UrlToUint8(credentialId);

    const assertion = await navigator.credentials.get({
      publicKey: {
        challenge,
        allowCredentials: [
          {
            type: 'public-key',
            id: rawIdBytes.buffer as ArrayBuffer,
          },
        ],
        userVerification: 'required',
        timeout: 60000,
      },
    });
    return !!assertion;
  } catch {
    return false;
  }
}
