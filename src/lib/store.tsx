"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import type { AccountRecord, AppState } from "./types";
import { accountKey, kvGet, kvSet, stateKey } from "./db";
import { packState, unpackState, type SerializedState } from "./state";
import {
  AuthError,
  clearKey,
  clearSession,
  logoutLocal,
  readKeyBytes,
  readSession,
  resetLocalAccount,
  unlockAccount,
  unlockIdentityAccount,
  zodiacFromBirthDate,
} from "./auth";
import { deriveKeyBytes, importKey, verifyPassword } from "./crypto";
import { saveKeyBytes } from "./auth";
import { clearReminders, scheduleReminders } from "./reminders";
import { LogoMark, Wordmark } from "@/components/logo";

type Phase = "loading" | "locked" | "ready";

interface AppContextValue {
  state: AppState;
  email: string;
  patch: (fn: (draft: AppState) => void) => void;
  flush: () => Promise<void>;
  logout: () => Promise<void>;
  /** Susun payload cadangan terenkripsi (berisi salt+verifier+state). */
  exportBackup: () => Promise<string | null>;
  /** Pulihkan dari payload cadangan. Null = berhasil. */
  importBackup: (json: string, password: string) => Promise<string | null>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp harus dipakai di dalam AppProvider.");
  return ctx;
}

/* ---------------- migrasi skala seragam (v1.1.0) ----------------
   Sebelumnya label ujung item terbalik dibalik per pertanyaan;
   kini semua pernyataan memakai 1 = sangat tidak setuju …
   5 = sangat setuju, sehingga nilai tersimpan lama pada lima
   item terbalik dibalik sekali saat state dimuat.              */

const REVERSE_SCALE_IDS = ["o2r", "c2r", "e2r", "a2r", "s2r"];

function migrateScaleUniform(s: AppState): AppState {
  const a = s.assessment;
  if (!a || a.scaleUniform) return s;
  const answers = { ...a.answers };
  for (const id of REVERSE_SCALE_IDS) {
    const v = answers[id];
    if (typeof v === "number" && v >= 1 && v <= 5) answers[id] = 6 - v;
  }
  s.assessment = { ...a, answers, scaleUniform: true };
  return s;
}

/* ---------------- splash ---------------- */

function Splash() {
  return (
    <div
      className="grid min-h-dvh place-items-center"
      role="status"
      aria-label="Memuat Diriku"
    >
      <div className="flex flex-col items-center gap-5">
        <span className="breathe">
          <LogoMark size={64} />
        </span>
        <Wordmark className="opacity-80" />
        <span className="flex gap-1.5" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="h-1.5 w-1.5 rounded-full bg-[color:var(--accent)]"
              style={{
                animation: "breathe 1.6s ease-in-out infinite",
                animationDelay: `${i * 0.22}s`,
              }}
            />
          ))}
      </span>
      </div>
    </div>
  );
}

/* ---------------- layar kunci ---------------- */

function LockScreen({
  email,
  onUnlock,
}: {
  email: string;
  onUnlock: (fullName: string, birthDate: string, zodiac: string, password: string) => Promise<void>;
}) {
  const identityMode = email.endsWith("@local.diriku");
  const [fullName, setFullName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const zodiac = birthDate ? zodiacFromBirthDate(birthDate) : "";
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy || (identityMode ? !fullName.trim() || !birthDate || !zodiac : !password)) return;
    setBusy(true);
    setError(null);
    try {
      await onUnlock(fullName, birthDate, zodiac, password);
    } catch (err) {
      setError(err instanceof AuthError ? err.message : "Gagal membuka kunci.");
      setBusy(false);
    }
  }

  async function forgot() {
    if (
      !window.confirm(
        "Mode lokal tidak menyimpan salinan kata sandi. Jika kata sandi hilang, satu-satunya jalan adalah menghapus data di perangkat ini dan memulai dari nol. Lanjutkan?"
      )
    )
      return;
    await resetLocalAccount(email);
    window.location.href = "/daftar";
  }

  return (
    <div className="grid min-h-dvh place-items-center px-5">
      <form onSubmit={submit} className="slide-up glass w-full max-w-md p-8">
        <span className="breathe inline-block">
          <LogoMark size={46} />
        </span>
        <h1 className="display mt-5 text-2xl">Aplikasi terkunci</h1>
        <p className="mt-2 text-sm text-[color:var(--text-muted)]">
          {identityMode ? "Masukkan nama lengkap dan tanggal lahir yang terkait dengan profil lokal ini." : "Data akun lama terenkripsi. Masukkan kata sandi untuk membukanya."}
        </p>
        {!identityMode && <p className="mt-4 rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] px-4 py-3 text-sm">Akun lama</p>}
        {identityMode ? <>
          <label className="mt-4 block text-sm font-medium" htmlFor="unlock-name">Nama lengkap</label>
          <input id="unlock-name" className="field mt-2" autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
          <label className="mt-4 block text-sm font-medium" htmlFor="unlock-birth">Tanggal lahir</label>
          <input id="unlock-birth" type="date" className="field mt-2" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} max={new Date().toISOString().slice(0, 10)} />
          {zodiac && <p className="mt-2 text-xs text-[color:var(--text-faint)]">Zodiak terhitung: {zodiac}</p>}
        </> : <>
          <label className="mt-4 block text-sm font-medium" htmlFor="unlock-pw">Kata sandi</label>
          <input id="unlock-pw" type="password" className="field mt-2" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" autoFocus />
        </>}
        {error && (
          <p className="slide-up mt-3 text-sm text-[color:var(--danger)]">{error}</p>
        )}
        <button type="submit" className="btn btn-primary mt-5 w-full" disabled={busy}>
          {busy ? "Membuka…" : "Buka profil"}
        </button>
        {!identityMode && <button type="button" onClick={forgot} className="mt-4 w-full text-center text-xs text-[color:var(--text-faint)] underline underline-offset-4 hover:text-[color:var(--text-muted)]">Lupa kata sandi? Mulai ulang dari nol</button>}
      </form>
    </div>
  );
}

/* ---------------- provider ---------------- */

export function AppProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("loading");
  const [state, setState] = useState<AppState | null>(null);
  const [lockEmail, setLockEmail] = useState("");

  const keyRef = useRef<CryptoKey | null>(null);
  const emailRef = useRef("");
  const stateRef = useRef<AppState | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const persist = useCallback(async (s: AppState) => {
    if (!keyRef.current) return;
    const doc = await packState(s, keyRef.current);
    await kvSet(stateKey(emailRef.current), doc);
  }, []);

  const boot = useCallback(async () => {
    const session = readSession();
    if (!session) {
      router.replace("/masuk");
      return;
    }
    const kb = readKeyBytes(session.email);
    if (!kb) {
      setLockEmail(session.email);
      setPhase("locked");
      return;
    }
    try {
      const key = await importKey(kb);
      const doc = await kvGet<SerializedState>(stateKey(session.email));
      if (!doc) {
        clearSession();
        clearKey();
        router.replace("/daftar");
        return;
      }
      const loaded = migrateScaleUniform(await unpackState(doc, key));
      keyRef.current = key;
      emailRef.current = session.email;
      stateRef.current = loaded;
      setState(loaded);
      setPhase("ready");
    } catch {
      clearSession();
      clearKey();
      router.replace("/masuk?error=unlock");
    }
  }, [router]);

  useEffect(() => {
    void boot();
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [boot]);

  useEffect(() => {
    if (state) document.documentElement.setAttribute("data-theme", state.settings.theme);
  }, [state?.settings.theme, state]);

  useEffect(() => {
    if (phase !== "ready" || !state) return;
    scheduleReminders(state);
    return () => clearReminders();
  }, [phase, state]);

  const patch = useCallback(
    (fn: (draft: AppState) => void) => {
      const prev = stateRef.current;
      if (!prev) return;
      const next: AppState = structuredClone(prev);
      fn(next);
      next.updatedAt = Date.now();
      stateRef.current = next;
      setState(next);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        void persist(next).catch((err) => {
          console.error("Gagal menyimpan perubahan lokal", err);
        });
      }, 350);
    },
    [persist]
  );

  const flush = useCallback(async () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (stateRef.current) await persist(stateRef.current);
  }, [persist]);

  const logout = useCallback(async () => {
    try {
      await flush();
    } catch {
      /* biarkan: sesi tetap dibersihkan */
    }
    logoutLocal();
    keyRef.current = null;
    stateRef.current = null;
    setState(null);
    router.replace("/masuk");
  }, [flush, router]);

  const unlock = useCallback(
    async (fullName: string, birthDate: string, zodiac: string, password: string) => {
      const identityMode = lockEmail.endsWith("@local.diriku");
      const unlocked = identityMode
        ? await unlockIdentityAccount(lockEmail, fullName, birthDate, zodiac)
        : await unlockAccount(lockEmail, password);
      const kb = readKeyBytes(lockEmail);
      if (!kb) throw new AuthError("Kunci tidak ditemukan.");
      keyRef.current = await importKey(kb);
      emailRef.current = lockEmail;
      stateRef.current = unlocked;
      setState(unlocked);
      setPhase("ready");
    },
    [lockEmail]
  );

  const exportBackup = useCallback(async (): Promise<string | null> => {
    if (!stateRef.current || !keyRef.current) return null;
    const email = emailRef.current;
    const account = await kvGet<AccountRecord>(accountKey(email));
    if (!account) return null;
    const doc = await packState(stateRef.current, keyRef.current);
    return JSON.stringify({
      kind: "diriku-backup",
      v: 1,
      at: Date.now(),
      email,
      salt: account.salt,
      verifier: account.verifier,
      doc,
    });
  }, []);

  const importBackup = useCallback(
    async (json: string, password: string): Promise<string | null> => {
      try {
        const payload = JSON.parse(json) as {
          kind?: string;
          email?: string;
          salt?: string;
          verifier?: string;
          doc?: SerializedState;
        };
        if (
          payload.kind !== "diriku-backup" ||
          !payload.doc ||
          !payload.salt ||
          !payload.verifier
        ) {
          return "File cadangan tidak valid.";
        }
        if (payload.email !== emailRef.current) {
          return `Cadangan ini milik ${payload.email} — bukan akun yang sedang terbuka.`;
        }
        const ok = await verifyPassword(password, payload.salt, payload.verifier);
        if (!ok) return "Kata sandi tidak cocok dengan cadangan ini.";
        const keyB64 = await deriveKeyBytes(password, payload.salt);
        const key = await importKey(keyB64);
        const loaded = migrateScaleUniform(await unpackState(payload.doc, key));
        const freshDoc = await packState(loaded, key);
        await kvSet(stateKey(emailRef.current), freshDoc);
        saveKeyBytes(emailRef.current, keyB64);
        keyRef.current = key;
        stateRef.current = loaded;
        setState(loaded);
        return null;
      } catch {
        return "Cadangan gagal dibaca — file rusak atau bukan milik Diriku.";
      }
    },
    []
  );

  if (phase === "loading" || !state) return <Splash />;

  if (phase === "locked") {
    return <LockScreen email={lockEmail} onUnlock={unlock} />;
  }

  return (
    <AppContext.Provider
      value={{
        state,
        email: state.email,
        patch,
        flush,
        logout,
        exportBackup,
        importBackup,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
