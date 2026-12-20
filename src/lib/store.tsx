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
import type { AppState } from "./types";
import { kvGet, kvSet, stateKey } from "./db";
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
} from "./auth";
import { importKey } from "./crypto";
import { clearReminders, scheduleReminders } from "./reminders";
import { LogoMark, Wordmark } from "@/components/logo";

type Phase = "loading" | "locked" | "ready";

interface AppContextValue {
  state: AppState;
  email: string;
  patch: (fn: (draft: AppState) => void) => void;
  flush: () => Promise<void>;
  logout: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp harus dipakai di dalam AppProvider.");
  return ctx;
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
  onUnlock: (password: string) => Promise<void>;
}) {
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!password || busy) return;
    setBusy(true);
    setError(null);
    try {
      await onUnlock(password);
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
          Data di perangkat ini terenkripsi. Masukkan kata sandi untuk membukanya.
        </p>
        <p className="mt-4 rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] px-4 py-3 text-sm">
          {email}
        </p>
        <label className="mt-4 block text-sm font-medium" htmlFor="unlock-pw">
          Kata sandi
        </label>
        <input
          id="unlock-pw"
          type="password"
          className="field mt-2"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          autoFocus
        />
        {error && (
          <p className="slide-up mt-3 text-sm text-[color:var(--danger)]">{error}</p>
        )}
        <button type="submit" className="btn btn-primary mt-5 w-full" disabled={busy}>
          {busy ? "Membuka…" : "Buka kunci"}
        </button>
        <button
          type="button"
          onClick={forgot}
          className="mt-4 w-full text-center text-xs text-[color:var(--text-faint)] underline underline-offset-4 hover:text-[color:var(--text-muted)]"
        >
          Lupa kata sandi? Mulai ulang dari nol
        </button>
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
      const loaded = await unpackState(doc, key);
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
    async (password: string) => {
      const unlocked = await unlockAccount(lockEmail, password);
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

  if (phase === "loading" || !state) return <Splash />;

  if (phase === "locked") {
    return <LockScreen email={lockEmail} onUnlock={unlock} />;
  }

  return (
    <AppContext.Provider
      value={{ state, email: state.email, patch, flush, logout }}
    >
      {children}
    </AppContext.Provider>
  );
}
