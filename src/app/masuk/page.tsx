"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { AuthError, loginAccount, resetLocalAccount } from "@/lib/auth";
import { Wordmark } from "@/components/logo";
import { Reveal } from "@/components/reveal";

function MasukForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(
    params.get("error") === "unlock"
      ? "Kunci tidak bisa dibuka — masukkan kata sandi lagi."
      : null
  );

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const state = await loginAccount(email, password);
      router.push(state.profile.onboardingDone ? "/beranda" : "/onboarding");
    } catch (err) {
      setError(err instanceof AuthError ? err.message : "Gagal masuk. Coba lagi.");
      setBusy(false);
    }
  }

  async function forgot() {
    if (!email.trim()) {
      setError("Isi email dulu, lalu tekan tombol lupa kata sandi.");
      return;
    }
    if (
      !window.confirm(
        "Mode lokal tidak menyimpan salinan kata sandi. Jika kata sandi hilang, satu-satunya jalan adalah menghapus data di perangkat ini dan memulai dari nol. Lanjutkan?"
      )
    )
      return;
    await resetLocalAccount(email);
    router.push("/daftar");
  }

  return (
    <Reveal className="glass p-7">
      <h1 className="display text-2xl">Selamat datang kembali</h1>
      <p className="mt-1.5 text-sm text-[color:var(--text-muted)]">
        Ruangmu tetap seperti yang kamu tinggalkan.
      </p>

      <form onSubmit={submit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="email" className="text-sm font-medium">
            Email
          </label>
          <input
            id="email"
            type="email"
            className="field mt-2"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="kamu@email.com"
            autoComplete="email"
            required
          />
        </div>
        <div>
          <label htmlFor="password" className="text-sm font-medium">
            Kata sandi
          </label>
          <div className="relative mt-2">
            <input
              id="password"
              type={show ? "text" : "password"}
              className="field pr-16"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[0.75rem] font-semibold text-[color:var(--text-faint)] hover:text-[color:var(--text-muted)]"
            >
              {show ? "Sembunyikan" : "Tampilkan"}
            </button>
          </div>
        </div>

        {error && (
          <p className="slide-up rounded-xl border border-[color:color-mix(in_srgb,var(--danger)_40%,transparent)] bg-[color:var(--danger-soft)] px-4 py-3 text-sm text-[color:var(--danger)]">
            {error}
          </p>
        )}

        <button type="submit" className="btn btn-primary w-full" disabled={busy}>
          {busy ? "Membuka ruangmu…" : "Masuk"}
        </button>
      </form>

      <div className="mt-4 flex items-center justify-between text-sm">
        <button
          type="button"
          onClick={forgot}
          className="text-[color:var(--text-faint)] underline underline-offset-4 hover:text-[color:var(--text-muted)]"
        >
          Lupa kata sandi?
        </button>
        <Link href="/daftar" className="link-draw font-semibold text-[color:var(--accent)]">
          Buat akun
        </Link>
      </div>
    </Reveal>
  );
}

export default function MasukPage() {
  return (
    <div className="grid min-h-dvh place-items-center px-4 py-10">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-6 inline-block">
          <Wordmark />
        </Link>
        <Suspense fallback={null}>
          <MasukForm />
        </Suspense>
        <p className="mt-5 text-center text-[0.78rem] leading-relaxed text-[color:var(--text-faint)]">
          Mode lokal: akun &amp; data hanya ada di perangkat ini.
          <br />
          Kata sandi disimpan sebagai hash — tidak pernah sebagai teks asli.
        </p>
      </div>
    </div>
  );
}
