import {
  accountKey,
  kvDel,
  kvGet,
  kvSet,
  stateKey,
} from "./db";
import {
  deriveKeyBytes,
  deriveVerifier,
  importKey,
  newSalt,
  randomId,
  verifyPassword,
} from "./crypto";
import { freshState, packState, unpackState, type SerializedState } from "./state";
import type { AccountRecord, AppState, ConsentFlags } from "./types";

const SESSION_KEY = "diriku.session";
const KEY_KEY = "diriku.key";
const SESSION_DAYS = 30;

export class AuthError extends Error {}

/* ---------------- sesi & kunci ---------------- */

interface Session {
  email: string;
  exp: number;
}

export function saveSession(email: string): void {
  const session: Session = {
    email: email.toLowerCase(),
    exp: Date.now() + SESSION_DAYS * 86_400_000,
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function readSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as Session;
    if (!s?.email || typeof s.exp !== "number" || s.exp < Date.now()) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return s;
  } catch {
    return null;
  }
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY);
}

export function saveKeyBytes(email: string, keyB64: string): void {
  sessionStorage.setItem(KEY_KEY, JSON.stringify({ email: email.toLowerCase(), keyB64 }));
}

export function readKeyBytes(email: string): string | null {
  try {
    const raw = sessionStorage.getItem(KEY_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as { email: string; keyB64: string };
    if (v.email !== email.toLowerCase()) return null;
    return v.keyB64;
  } catch {
    return null;
  }
}

export function clearKey(): void {
  sessionStorage.removeItem(KEY_KEY);
}

/* ---------------- batas percobaan masuk ---------------- */

const attemptKey = (email: string) => `diriku.attempts.${email.toLowerCase()}`;

function checkAttempts(email: string): void {
  try {
    const raw = localStorage.getItem(attemptKey(email));
    if (!raw) return;
    const a = JSON.parse(raw) as { count: number; until: number };
    if (a.until > Date.now()) {
      const mins = Math.ceil((a.until - Date.now()) / 60_000);
      throw new AuthError(
        `Terlalu banyak percobaan. Coba lagi dalam ${mins} menit.`
      );
    }
  } catch (e) {
    if (e instanceof AuthError) throw e;
  }
}

function bumpAttempts(email: string): void {
  const raw = localStorage.getItem(attemptKey(email));
  let count = 0;
  if (raw) {
    try {
      const a = JSON.parse(raw) as { count: number; until: number };
      // jika masa hukuman sudah lewat, hitungan dimulai lagi
      count = a.until <= Date.now() ? 0 : a.count;
    } catch {
      count = 0;
    }
  }
  count += 1;
  const until = count >= 5 ? Date.now() + 5 * 60_000 : 0;
  localStorage.setItem(attemptKey(email), JSON.stringify({ count, until }));
}

function resetAttempts(email: string): void {
  localStorage.removeItem(attemptKey(email));
}

/* ---------------- utilitas ---------------- */

export function ageFromBirthDate(birthDate: string): number {
  const [y, m, d] = birthDate.split("-").map(Number);
  if (!y || !m || !d) return 0;
  const now = new Date();
  let age = now.getFullYear() - y;
  const beforeBirthday =
    now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d);
  if (beforeBirthday) age -= 1;
  return age;
}

/* ---------------- identitas lokal untuk login (tanpa server/cloud) ---------------- */

export function zodiacFromBirthDate(birthDate: string): string {
  const [, monthRaw, dayRaw] = birthDate.split("-");
  const month = Number(monthRaw);
  const day = Number(dayRaw);
  if (!month || !day || month > 12 || day > 31) return "";
  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return "Aries";
  if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return "Taurus";
  if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) return "Gemini";
  if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) return "Cancer";
  if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return "Leo";
  if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return "Virgo";
  if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return "Libra";
  if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) return "Scorpio";
  if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) return "Sagittarius";
  if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return "Capricorn";
  if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return "Aquarius";
  return "Pisces";
}

function identitySecret(fullName: string, birthDate: string, zodiac: string): string {
  return `${fullName.trim().normalize("NFKC").toLocaleLowerCase("id-ID")}::${birthDate}::${zodiac}`;
}

async function identityAccountId(fullName: string, birthDate: string, zodiac: string): Promise<string> {
  const bytes = new TextEncoder().encode(identitySecret(fullName, birthDate, zodiac));
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  const hex = Array.from(digest, (b) => b.toString(16).padStart(2, "0")).join("");
  return `local-${hex}@local.diriku`;
}

export async function registerIdentityAccount(input: {
  fullName: string;
  birthDate: string;
  zodiac: string;
  consents: ConsentFlags;
}): Promise<AppState> {
  const fullName = input.fullName.trim().replace(/\\s+/g, " ");
  const zodiac = zodiacFromBirthDate(input.birthDate);
  if (fullName.length < 3) throw new AuthError("Masukkan nama lengkap (minimal 3 karakter).");
  if (!input.birthDate || ageFromBirthDate(input.birthDate) < 18) {
    throw new AuthError("Diriku hanya untuk usia 18 tahun ke atas.");
  }
  if (!zodiac || input.zodiac !== zodiac) throw new AuthError("Zodiak tidak cocok dengan tanggal lahir.");

  const localId = await identityAccountId(fullName, input.birthDate, zodiac);
  if (await kvGet<AccountRecord>(accountKey(localId))) {
    throw new AuthError("Profil ini sudah ada di perangkat. Silakan masuk dengan identitas yang sama.");
  }
  const salt = newSalt();
  const secret = identitySecret(fullName, input.birthDate, zodiac);
  const [verifier, keyB64] = await Promise.all([
    deriveVerifier(secret, salt),
    deriveKeyBytes(secret, salt),
  ]);
  const account: AccountRecord = { email: localId, salt, verifier, createdAt: Date.now(), userId: randomId() };
  const state = freshState({
    email: localId,
    userId: account.userId,
    nickname: fullName,
    birthDate: input.birthDate,
    zodiac,
    consents: input.consents,
  });
  const key = await importKey(keyB64);
  const doc = await packState(state, key);
  await kvSet(accountKey(localId), account);
  await kvSet(stateKey(localId), doc);
  saveSession(localId);
  saveKeyBytes(localId, keyB64);
  resetAttempts(localId);
  return state;
}

export async function loginIdentityAccount(fullName: string, birthDate: string, zodiac: string): Promise<AppState> {
  if (ageFromBirthDate(birthDate) < 18) throw new AuthError("Diriku hanya untuk usia 18 tahun ke atas.");
  const localId = await identityAccountId(fullName, birthDate, zodiac);
  const { state } = await openAccount(localId, identitySecret(fullName, birthDate, zodiac));
  return state;
}

export async function unlockIdentityAccount(localId: string, fullName: string, birthDate: string, zodiac: string): Promise<AppState> {
  const expectedId = await identityAccountId(fullName, birthDate, zodiac);
  if (expectedId !== localId) throw new AuthError("Identitas tidak cocok dengan akun lokal ini.");
  const { state } = await openAccount(localId, identitySecret(fullName, birthDate, zodiac));
  return state;
}

/* ---------------- registrasi akun email lama (migrasi) ---------------- */

export async function registerAccount(input: {
  email: string;
  password: string;
  nickname: string;
  birthDate: string;
  consents: ConsentFlags;
}): Promise<AppState> {
  const email = input.email.trim().toLowerCase();

  if (ageFromBirthDate(input.birthDate) < 18) {
    throw new AuthError("Diriku hanya untuk usia 18 tahun ke atas.");
  }

  const existing = await kvGet<AccountRecord>(accountKey(email));
  if (existing) throw new AuthError("Email ini sudah terdaftar. Coba masuk.");

  const salt = newSalt();
  const [verifier, keyB64] = await Promise.all([
    deriveVerifier(input.password, salt),
    deriveKeyBytes(input.password, salt),
  ]);

  const account: AccountRecord = {
    email,
    salt,
    verifier,
    createdAt: Date.now(),
    userId: randomId(),
  };

  const key = await importKey(keyB64);
  const state = freshState({
    email,
    userId: account.userId,
    nickname: input.nickname.trim(),
    birthDate: input.birthDate,
    zodiac: zodiacFromBirthDate(input.birthDate),
    consents: input.consents,
  });
  const doc = await packState(state, key);

  await kvSet(accountKey(email), account);
  await kvSet(stateKey(email), doc);

  saveSession(email);
  saveKeyBytes(email, keyB64);
  resetAttempts(email);

  return state;
}

/* ---------------- masuk & buka kunci ---------------- */

async function openAccount(
  email: string,
  password: string
): Promise<{ state: AppState; account: AccountRecord }> {
  const clean = email.trim().toLowerCase();
  checkAttempts(clean);

  const account = await kvGet<AccountRecord>(accountKey(clean));
  if (!account) throw new AuthError("Email belum terdaftar di perangkat ini.");

  const ok = await verifyPassword(password, account.salt, account.verifier);
  if (!ok) {
    bumpAttempts(clean);
    throw new AuthError("Kata sandi salah.");
  }

  const doc = await kvGet<SerializedState>(stateKey(clean));
  if (!doc) throw new AuthError("Data akun tidak ditemukan di perangkat ini.");

  const keyB64 = await deriveKeyBytes(password, account.salt);
  const key = await importKey(keyB64);
  const state = await unpackState(doc, key);

  resetAttempts(clean);
  saveSession(clean);
  saveKeyBytes(clean, keyB64);

  return { state, account };
}

/** Masuk dari halaman /masuk. */
export async function loginAccount(
  email: string,
  password: string
): Promise<AppState> {
  const { state } = await openAccount(email, password);
  return state;
}

/** Buka kunci aplikasi (layar kunci) — memverifikasi ulang kata sandi. */
export async function unlockAccount(
  email: string,
  password: string
): Promise<AppState> {
  const { state } = await openAccount(email, password);
  return state;
}

/* ---------------- keluar & reset lokal ---------------- */

export function logoutLocal(): void {
  clearSession();
  clearKey();
}

/**
 * Reset lokal: menghapus seluruh data di perangkat ini.
 * Dipakai untuk alur "lupa kata sandi" pada mode local-first
 * (tanpa server, kata sandi tidak dapat dipulihkan).
 */
export async function resetLocalAccount(email: string): Promise<void> {
  const clean = email.trim().toLowerCase();
  await kvDel(accountKey(clean));
  await kvDel(stateKey(clean));
  localStorage.removeItem(attemptKey(clean));
  if (readSession()?.email === clean) logoutLocal();
}
