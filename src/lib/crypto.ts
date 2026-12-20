/* ============================================================
   Kriptografi lokal: PBKDF2 (autentikasi) + AES-GCM (enkripsi)
   Kunci tidak pernah meninggalkan perangkat.
   ============================================================ */

const enc = new TextEncoder();
const dec = new TextDecoder();

const PBKDF2_ITER = 210_000;

function toB64(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin);
}

function fromB64(b64: string): Uint8Array {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

export function randomBytes(n: number): Uint8Array {
  const b = new Uint8Array(n);
  crypto.getRandomValues(b);
  return b;
}

export const randomId = () =>
  `${Date.now().toString(36)}-${Array.from(randomBytes(6))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")}`;

async function pbkdf2(
  password: string,
  salt: Uint8Array,
  purpose: string
): Promise<ArrayBuffer> {
  const master = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt: salt as unknown as BufferSource,
      iterations: PBKDF2_ITER,
    },
    master,
    256
  );
  // Campur purpose: verifier (auth) dan kunci enkripsi tidak pernah sama
  const p = enc.encode(purpose);
  const mix = new Uint8Array(bits);
  for (let i = 0; i < p.length && i < mix.length; i++) mix[i] ^= p[i];
  return mix.buffer;
}

/** Salt acak untuk akun baru (base64). */
export const newSalt = () => toB64(randomBytes(16));

/** Hash kata sandi yang tersimpan (bukan teks asli). */
export async function deriveVerifier(
  password: string,
  saltB64: string
): Promise<string> {
  const bits = await pbkdf2(password, fromB64(saltB64), "diriku::auth");
  return toB64(new Uint8Array(bits));
}

/** Kunci enkripsi AES-GCM 256 dari kata sandi + salt. */
export async function deriveKeyBytes(
  password: string,
  saltB64: string
): Promise<string> {
  const bits = await pbkdf2(password, fromB64(saltB64), "diriku::enc");
  return toB64(new Uint8Array(bits));
}

export async function importKey(keyB64: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    fromB64(keyB64) as unknown as BufferSource,
    { name: "AES-GCM" },
    false,
    ["encrypt", "decrypt"]
  );
}

/** Perbandingan aman (constant-time) untuk verifier. */
export function timingSafeEqual(aB64: string, bB64: string): boolean {
  try {
    const a = fromB64(aB64);
    const b = fromB64(bB64);
    if (a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
    return diff === 0;
  } catch {
    return false;
  }
}

export async function verifyPassword(
  password: string,
  saltB64: string,
  verifierB64: string
): Promise<boolean> {
  const candidate = await deriveVerifier(password, saltB64);
  return timingSafeEqual(candidate, verifierB64);
}

/** Enkripsi objek apa pun → string base64(iv ‖ ciphertext). */
export async function encryptJSON(
  key: CryptoKey,
  value: unknown
): Promise<string> {
  const iv = randomBytes(12);
  const data = enc.encode(JSON.stringify(value));
  const cipher = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv: iv as unknown as BufferSource },
    key,
    data as unknown as BufferSource
  );
  const out = new Uint8Array(iv.length + cipher.byteLength);
  out.set(iv, 0);
  out.set(new Uint8Array(cipher), iv.length);
  return toB64(out);
}

export async function decryptJSON<T>(
  key: CryptoKey,
  blob: string
): Promise<T> {
  const raw = fromB64(blob);
  const iv = raw.subarray(0, 12);
  const body = raw.subarray(12);
  const plain = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: iv as unknown as BufferSource },
    key,
    body as unknown as BufferSource
  );
  return JSON.parse(dec.decode(plain)) as T;
}
