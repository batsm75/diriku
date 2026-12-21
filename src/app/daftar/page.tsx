"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { AuthError, ageFromBirthDate, registerIdentityAccount, zodiacFromBirthDate } from "@/lib/auth";
import { Wordmark } from "@/components/logo";
import { Reveal } from "@/components/reveal";

function ConsentCheck({ checked, onChange, children, id }: {
  checked: boolean; onChange: (v: boolean) => void; children: React.ReactNode; id: string;
}) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-start gap-3 rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] p-3.5 transition-colors hover:border-[color:var(--border-strong)]">
      <input id={id} type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span aria-hidden="true" className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border" style={{ borderColor: checked ? "var(--accent)" : "var(--border-strong)", background: checked ? "var(--accent)" : "transparent" }}>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2.5 6.2 5 8.7 9.5 3.8" stroke="var(--accent-ink)" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </span>
      <span className="text-[0.83rem] leading-relaxed text-[color:var(--text-muted)]">{children}</span>
    </label>
  );
}

export default function DaftarPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [consents, setConsents] = useState({ terms: false, privacy: false, sensitive: false, aiProcessing: false });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const age = birthDate ? ageFromBirthDate(birthDate) : null;
  const zodiac = useMemo(() => birthDate ? zodiacFromBirthDate(birthDate) : "", [birthDate]);
  const allConsents = Object.values(consents).every(Boolean);
  const valid = fullName.trim().split(/\s+/).length >= 2 && fullName.trim().length >= 3 && age !== null && age >= 18 && !!zodiac && allConsents;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid || busy) return;
    setBusy(true); setError(null);
    try {
      await registerIdentityAccount({ fullName, birthDate, zodiac, consents: { ...consents, at: Date.now() } });
      setDone(true);
      setTimeout(() => router.push("/onboarding"), 500);
    } catch (err) {
      setError(err instanceof AuthError ? err.message : "Pembuatan profil gagal. Coba lagi.");
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-dvh place-items-center px-4 py-10">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-6 inline-block"><Wordmark /></Link>
        <Reveal className="glass p-7">
          <h1 className="display text-2xl">Buat profil Diriku</h1>
          <p className="mt-1.5 text-sm text-[color:var(--text-muted)]">Masuk lokal dengan nama lengkap, tanggal lahir, dan zodiak.</p>
          <div className="mt-4 rounded-xl border border-[color:var(--border)] p-3 text-xs leading-relaxed text-[color:var(--text-faint)]">
            Identitas disimpan terenkripsi hanya di perangkat ini dan tidak dikirim ke server/cloud. Sistem ini tidak memakai kata sandi; nama dan tanggal lahir lebih mudah ditebak, jadi jangan gunakan untuk melindungi data sensitif dari orang yang memiliki akses ke perangkatmu.
          </div>
          <form onSubmit={submit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="full-name" className="text-sm font-medium">Nama lengkap</label>
              <input id="full-name" className="field mt-2" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Mis. Rani Putri" autoComplete="name" required />
            </div>
            <div>
              <label htmlFor="dob" className="text-sm font-medium">Tanggal lahir</label>
              <input id="dob" type="date" className="field mt-2" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} max={new Date().toISOString().slice(0, 10)} required />
              {age !== null && <p className="mt-2 text-[0.78rem]" style={{ color: age >= 18 ? "var(--good)" : "var(--danger)" }}>{age >= 18 ? `Usia ${age} tahun — memenuhi syarat 18+.` : `Usia ${age} tahun. Diriku hanya untuk usia 18 ke atas.`}</p>}
            </div>
            <div>
              <label htmlFor="zodiac" className="text-sm font-medium">Zodiak (dihitung dari tanggal lahir)</label>
              <input id="zodiac" className="field mt-2" value={zodiac} readOnly placeholder="Pilih tanggal lahir dahulu" />
            </div>
            <fieldset className="space-y-2.5 pt-1">
              <legend className="mb-1 text-sm font-medium">Persetujuan</legend>
              <ConsentCheck id="c-terms" checked={consents.terms} onChange={(v) => setConsents((c) => ({ ...c, terms: v }))}>Saya menyetujui <Link href="/syarat" target="_blank" className="text-[color:var(--accent)] underline">Syarat Penggunaan</Link>.</ConsentCheck>
              <ConsentCheck id="c-privacy" checked={consents.privacy} onChange={(v) => setConsents((c) => ({ ...c, privacy: v }))}>Saya membaca <Link href="/privasi" target="_blank" className="text-[color:var(--accent)] underline">Kebijakan Privasi</Link>.</ConsentCheck>
              <ConsentCheck id="c-sensitive" checked={consents.sensitive} onChange={(v) => setConsents((c) => ({ ...c, sensitive: v }))}>Saya setuju jawaban asesmen, jurnal, dan mood diproses serta disimpan terenkripsi secara lokal di perangkat ini.</ConsentCheck>
              <ConsentCheck id="c-ai" checked={consents.aiProcessing} onChange={(v) => setConsents((c) => ({ ...c, aiProcessing: v }))}>Saya memahami laporan ini bersifat reflektif, bukan diagnosis atau tes psikologi tervalidasi, dan perlu ditinjau psikolog untuk penggunaan profesional.</ConsentCheck>
            </fieldset>
            {error && <p className="rounded-xl border border-[color:var(--danger)] p-3 text-sm text-[color:var(--danger)]">{error}</p>}
            <button type="submit" className="btn btn-primary w-full" disabled={!valid || busy || done}>{done ? "Profil siap ✓" : busy ? "Menyiapkan profil…" : "Buat profil"}</button>
          </form>
          <p className="mt-5 text-center text-sm text-[color:var(--text-muted)]">Sudah punya profil? <Link href="/masuk" className="font-semibold text-[color:var(--accent)]">Masuk</Link></p>
          <p className="mt-3 text-center text-xs text-[color:var(--text-faint)]"><Link href="/masuk?legacy=1" className="underline">Masuk dengan akun email lama</Link></p>
        </Reveal>
      </div>
    </div>
  );
}
