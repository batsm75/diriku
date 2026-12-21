"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { AuthError, ageFromBirthDate, registerAccount } from "@/lib/auth";
import { Wordmark } from "@/components/logo";
import { Reveal } from "@/components/reveal";

function strengthOf(pw: string): { score: number; label: string } {
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^\w\s]/.test(pw)) score++;
  const labels = ["terlalu pendek", "lemah", "cukup", "baik", "kuat", "sangat kuat"];
  return { score: Math.min(score, 5), label: labels[Math.min(score, 5)] };
}

function ConsentCheck({
  checked,
  onChange,
  children,
  id,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  children: React.ReactNode;
  id: string;
}) {
  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-start gap-3 rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] p-3.5 transition-colors hover:border-[color:var(--border-strong)]"
    >
      <input
        id={id}
        type="checkbox"
        className="peer sr-only"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span
        aria-hidden="true"
        className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border transition-all duration-300"
        style={{
          borderColor: checked ? "var(--accent)" : "var(--border-strong)",
          background: checked ? "var(--accent)" : "transparent",
        }}
      >
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="tick">
          <path
            d="M2.5 6.2 5 8.7 9.5 3.8"
            stroke="var(--accent-ink)"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="text-[0.83rem] leading-relaxed text-[color:var(--text-muted)]">
        {children}
      </span>
    </label>
  );
}

export default function DaftarPage() {
  const router = useRouter();
  const [nickname, setNickname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [consents, setConsents] = useState({
    terms: false,
    privacy: false,
    sensitive: false,
    aiProcessing: false,
  });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const strength = useMemo(() => strengthOf(password), [password]);
  const age = birthDate ? ageFromBirthDate(birthDate) : null;
  const ageOk = age !== null && age >= 18;
  const allConsents =
    consents.terms && consents.privacy && consents.sensitive && consents.aiProcessing;
  const valid =
    nickname.trim().length >= 2 &&
    /.+@.+\..+/.test(email) &&
    password.length >= 8 &&
    ageOk &&
    allConsents;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid || busy) return;
    setBusy(true);
    setError(null);
    try {
      await registerAccount({
        email,
        password,
        nickname,
        birthDate,
        consents: { ...consents, at: Date.now() },
      });
      setDone(true);
      setTimeout(() => router.push("/onboarding"), 650);
    } catch (err) {
      setError(err instanceof AuthError ? err.message : "Pendaftaran gagal. Coba lagi.");
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-dvh place-items-center px-4 py-10">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-6 inline-block">
          <Wordmark />
        </Link>

        <Reveal className="glass p-7">
          <h1 className="display text-2xl">Mulai mengenal dirimu</h1>
          <p className="mt-1.5 text-sm text-[color:var(--text-muted)]">
            Gratis · 18+ · data disimpan &amp; terenkripsi di perangkatmu sendiri.
          </p>

          <form onSubmit={submit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="nickname" className="text-sm font-medium">
                Nama panggilan
              </label>
              <input
                id="nickname"
                className="field mt-2"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="Mis. Rani"
                autoComplete="nickname"
                required
              />
            </div>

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
              <input
                id="password"
                type="password"
                className="field mt-2"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 8 karakter"
                autoComplete="new-password"
                required
              />
              <div className="mt-2 flex items-center gap-3">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[color:var(--surface-strong)]">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${(strength.score / 5) * 100}%`,
                      background:
                        strength.score >= 4
                          ? "var(--good)"
                          : strength.score >= 3
                            ? "var(--amber)"
                            : "var(--danger)",
                    }}
                  />
                </div>
                <span className="w-28 text-right text-[0.72rem] text-[color:var(--text-faint)]">
                  {password ? strength.label : " "}
                </span>
              </div>
            </div>

            <div>
              <label htmlFor="dob" className="text-sm font-medium">
                Tanggal lahir
              </label>
              <input
                id="dob"
                type="date"
                className="field mt-2"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                max={new Date().toISOString().slice(0, 10)}
                required
              />
              {age !== null && (
                <p
                  className="slide-up mt-2 text-[0.78rem]"
                  style={{ color: ageOk ? "var(--good)" : "var(--danger)" }}
                >
                  {ageOk
                    ? `Usia ${age} tahun — memenuhi syarat 18+.`
                    : `Usia ${age} tahun. Diriku hanya untuk usia 18 ke atas.`}
                </p>
              )}
            </div>

            <fieldset className="space-y-2.5 pt-1">
              <legend className="mb-1 text-sm font-medium">Persetujuan</legend>
              <ConsentCheck
                id="c-terms"
                checked={consents.terms}
                onChange={(v) => setConsents((c) => ({ ...c, terms: v }))}
              >
                Saya menyetujui{" "}
                <Link href="/syarat" target="_blank" className="text-[color:var(--accent)] underline underline-offset-2">
                  Syarat Penggunaan
                </Link>
                .
              </ConsentCheck>
              <ConsentCheck
                id="c-privacy"
                checked={consents.privacy}
                onChange={(v) => setConsents((c) => ({ ...c, privacy: v }))}
              >
                Saya membaca dan menyetujui{" "}
                <Link href="/privasi" target="_blank" className="text-[color:var(--accent)] underline underline-offset-2">
                  Kebijakan Privasi
                </Link>
                .
              </ConsentCheck>
              <ConsentCheck
                id="c-sensitive"
                checked={consents.sensitive}
                onChange={(v) => setConsents((c) => ({ ...c, sensitive: v }))}
              >
                Saya setuju <strong className="text-[color:var(--text)]">secara eksplisit</strong> data
                sensitif (jawaban asesmen, jurnal, mood) diproses dan disimpan terenkripsi di
                perangkat ini.
              </ConsentCheck>
              <ConsentCheck
                id="c-ai"
                checked={consents.aiProcessing}
                onChange={(v) => setConsents((c) => ({ ...c, aiProcessing: v }))}
              >
                Saya setuju jawaban asesmen diproses secara lokal untuk menghasilkan refleksi profil dan laporan. Saya memahami hasil eksperimen ini bukan diagnosis atau tes psikologi tervalidasi dan perlu ditinjau psikolog.
              </ConsentCheck>
            </fieldset>

            {error && (
              <p className="slide-up rounded-xl border border-[color:color-mix(in_srgb,var(--danger)_40%,transparent)] bg-[color:var(--danger-soft)] px-4 py-3 text-sm text-[color:var(--danger)]">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="btn btn-primary w-full"
              disabled={!valid || busy || done}
            >
              {done ? "Selamat datang ✓" : busy ? "Menyiapkan ruangmu…" : "Buat akun gratis"}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-[color:var(--text-muted)]">
            Sudah punya akun?{" "}
            <Link href="/masuk" className="link-draw font-semibold text-[color:var(--accent)]">
              Masuk
            </Link>
          </p>
        </Reveal>
      </div>
    </div>
  );
}
