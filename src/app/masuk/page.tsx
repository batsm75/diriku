"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { AuthError, ageFromBirthDate, loginAccount, loginIdentityAccount, resetLocalAccount, zodiacFromBirthDate } from "@/lib/auth";
import { Wordmark } from "@/components/logo";
import { Reveal } from "@/components/reveal";

function MasukForm() {
  const router = useRouter();
  const params = useSearchParams();
  const legacy = params.get("legacy") === "1";
  const [fullName, setFullName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(params.get("error") === "unlock" ? "Identitas tidak cocok. Masukkan kembali nama lengkap dan tanggal lahir." : null);
  const age = birthDate ? ageFromBirthDate(birthDate) : null;
  const zodiac = useMemo(() => birthDate ? zodiacFromBirthDate(birthDate) : "", [birthDate]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true); setError(null);
    try {
      const state = legacy
        ? await loginAccount(email, password)
        : await loginIdentityAccount(fullName, birthDate, zodiac);
      router.push(state.profile.onboardingDone ? "/beranda" : "/onboarding");
    } catch (err) {
      setError(err instanceof AuthError ? err.message : "Gagal masuk. Periksa kembali data yang dimasukkan.");
      setBusy(false);
    }
  }

  async function forgot() {
    if (!email.trim()) { setError("Isi email lama dulu, lalu tekan tombol ini."); return; }
    if (!window.confirm("Mode lokal tidak menyimpan salinan kata sandi. Menghapus akun email lama akan menghapus seluruh data di perangkat ini. Lanjutkan?")) return;
    await resetLocalAccount(email);
    router.push("/daftar");
  }

  return (
    <Reveal className="glass p-7">
      <h1 className="display text-2xl">{legacy ? "Masuk akun email lama" : "Masuk ke Diriku"}</h1>
      <p className="mt-1.5 text-sm text-[color:var(--text-muted)]">
        {legacy ? "Akses akun lama dengan email dan kata sandi yang pernah digunakan." : "Masukkan nama lengkap dan tanggal lahir yang sama dengan saat membuat profil."}
      </p>
      {!legacy && <p className="mt-3 rounded-xl border border-[color:var(--border)] p-3 text-xs leading-relaxed text-[color:var(--text-faint)]">Zodiak dihitung otomatis dari tanggal lahir. Identitas tidak dikirim ke server/cloud. Tanpa kata sandi, orang lain yang mengetahui nama dan tanggal lahirmu mungkin dapat membuka akun lokal ini.</p>}
      <form onSubmit={submit} className="mt-6 space-y-4">
        {legacy ? <>
          <div><label htmlFor="email" className="text-sm font-medium">Email</label><input id="email" type="email" className="field mt-2" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required /></div>
          <div><label htmlFor="password" className="text-sm font-medium">Kata sandi</label><div className="relative mt-2"><input id="password" type={show ? "text" : "password"} className="field pr-16" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required /><button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs">{show ? "Sembunyikan" : "Tampilkan"}</button></div></div>
        </> : <>
          <div><label htmlFor="full-name" className="text-sm font-medium">Nama lengkap</label><input id="full-name" className="field mt-2" value={fullName} onChange={(e) => setFullName(e.target.value)} autoComplete="name" required /></div>
          <div><label htmlFor="birth-date" className="text-sm font-medium">Tanggal lahir</label><input id="birth-date" type="date" className="field mt-2" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} max={new Date().toISOString().slice(0, 10)} required />{age !== null && <p className="mt-2 text-xs text-[color:var(--text-muted)]">{age >= 18 ? `${age} tahun · ${zodiac}` : "Diriku hanya untuk usia 18 tahun ke atas."}</p>}</div>
        </>}
        {error && <p className="rounded-xl border border-[color:var(--danger)] p-3 text-sm text-[color:var(--danger)]">{error}</p>}
        <button type="submit" className="btn btn-primary w-full" disabled={busy}>{busy ? "Membuka profil…" : "Masuk"}</button>
      </form>
      <div className="mt-4 flex items-center justify-between text-sm">
        {legacy ? <button type="button" onClick={forgot} className="text-[color:var(--text-faint)] underline">Lupa kata sandi? Hapus akun lama</button> : <span />}
        <Link href={legacy ? "/masuk" : "/masuk?legacy=1"} className="font-semibold text-[color:var(--accent)]">{legacy ? "Masuk profil baru" : "Akun email lama"}</Link>
      </div>
      {!legacy && <p className="mt-4 text-center text-sm text-[color:var(--text-muted)]">Belum punya profil? <Link href="/daftar" className="font-semibold text-[color:var(--accent)]">Buat profil</Link></p>}
    </Reveal>
  );
}

export default function MasukPage() {
  return <div className="grid min-h-dvh place-items-center px-4 py-10"><div className="w-full max-w-md"><Link href="/" className="mb-6 inline-block"><Wordmark /></Link><Suspense fallback={null}><MasukForm /></Suspense><p className="mt-5 text-center text-[0.78rem] leading-relaxed text-[color:var(--text-faint)]">Profil tersimpan lokal pada perangkat ini. Tidak ada akun cloud untuk login utama.</p></div></div>;
}
