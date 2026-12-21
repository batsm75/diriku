"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useApp } from "@/lib/store";
import {
  canNotify,
  askNotificationPermission,
} from "@/lib/reminders";
import { exportHabitCSV, exportJSON, exportMoodCSV } from "@/lib/export";
import { resetLocalAccount } from "@/lib/auth";
import {
  cloudConfigured,
  cloudConnect,
  cloudDelete,
  cloudDisconnect,
  cloudDownload,
  cloudSession,
  cloudUpload,
} from "@/lib/cloud";
import { Reveal } from "@/components/reveal";

const aiStyles = [
  { id: "lembut", label: "Lembut", desc: "Menenangkan, banyak ruang untuk bernapas." },
  { id: "tegas", label: "Tegas tapi ramah", desc: "Langsung ke inti, tetap sopan." },
  { id: "santai", label: "Santai", desc: "Ngobrol kayak teman dekat." },
] as const;

function Card({
  title,
  children,
  delay = 0,
}: {
  title: string;
  children: React.ReactNode;
  delay?: number;
}) {
  return (
    <Reveal delay={delay} className="glass p-6">
      <h2 className="font-semibold">{title}</h2>
      <div className="mt-4">{children}</div>
    </Reveal>
  );
}

function Toggle({
  checked,
  onChange,
  label,
  desc,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  desc?: string;
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 py-2.5">
      <span className="min-w-0">
        <span className="block text-sm font-medium">{label}</span>
        {desc && (
          <span className="mt-0.5 block text-[0.78rem] leading-relaxed text-[color:var(--text-muted)]">
            {desc}
          </span>
        )}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className="relative mt-0.5 h-6.5 w-11 shrink-0 rounded-full transition-colors duration-300"
        style={{
          height: "26px",
          background: checked ? "var(--accent)" : "var(--surface-strong)",
          border: "1px solid var(--border)",
        }}
      >
        <span
          className="absolute top-1/2 h-4.5 w-4.5 rounded-full transition-all duration-400"
          style={{
            height: "18px",
            width: "18px",
            left: checked ? "26px" : "4px",
            top: "50%",
            transform: "translateY(-50%)",
            background: checked ? "var(--accent-ink)" : "var(--text-faint)",
            transitionTimingFunction: "var(--ease-spring)",
          }}
        />
      </button>
    </label>
  );
}

export default function PengaturanPage() {
  const { state, patch, logout, exportBackup, importBackup } = useApp();
  const [notif, setNotif] = useState<"ya" | "ditolak" | "tak-ada" | "default">("default");
  const [nicknameDraft, setNicknameDraft] = useState(state.profile.nickname);
  const [savedNick, setSavedNick] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [cloudEmail, setCloudEmail] = useState<string | null>(null);
  const [cloudPw, setCloudPw] = useState("");
  const [cloudBusy, setCloudBusy] = useState(false);

  useEffect(() => {
    setNotif(canNotify());
    if (cloudConfigured) {
      void cloudSession().then((s) => setCloudEmail(s?.user.email ?? null));
    }
  }, []);

  function flash(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  }

  function saveNickname() {
    const v = nicknameDraft.trim();
    if (v.length < 2) return;
    patch((s) => {
      s.profile.nickname = v;
    });
    setSavedNick(true);
    setTimeout(() => setSavedNick(false), 1800);
  }

  async function enableNotif() {
    const ok = await askNotificationPermission();
    setNotif(canNotify());
    flash(ok ? "Notifikasi aktif — pengingat mengikuti jam kebiasaanmu." : "Notifikasi belum diizinkan peramban.");
  }

  async function deleteAccount() {
    const first = window.confirm(
      "Hapus akun BESERTA seluruh data di perangkat ini? Tindakan ini permanen dan tidak bisa dibatalkan."
    );
    if (!first) return;
    const second = window.confirm(
      "Konfirmasi terakhir: asesmen, jurnal, chat, mood, dan kebiasaan akan hilang selamanya. Hapus sekarang?"
    );
    if (!second) return;
    await resetLocalAccount(state.email);
    window.location.href = "/daftar";
  }

  async function revokeConsent() {
    if (
      !window.confirm(
        "Cabut persetujuan data sensitif? Jawaban asesmen, jurnal, chat, dan alasan terbesarmu akan dihapus dari perangkat ini."
      )
    )
      return;
    patch((s) => {
      s.assessment = null;
      s.journals = [];
      s.chat = [];
      s.why = "";
      s.pastResults = [];
      s.profile.consents.sensitive = false;
      s.profile.consents.aiProcessing = false;
      s.profile.consents.at = Date.now();
    });
    flash("Data sensitif dihapus & persetujuan dicabut.");
  }

  async function connectAndBackup() {
    if (!cloudPw) return flash("Masukkan kata sandi akunmu dulu.");
    setCloudBusy(true);
    try {
      const err = await cloudConnect(state.email, cloudPw);
      if (err) return flash(err);
      const payload = await exportBackup();
      if (!payload) return flash("Gagal menyusun cadangan.");
      const upErr = await cloudUpload(JSON.parse(payload));
      if (upErr) return flash(upErr);
      const s = await cloudSession();
      setCloudEmail(s?.user.email ?? null);
      setCloudPw("");
      flash("Tersambung & cadangan pertama terunggah ✓");
    } finally {
      setCloudBusy(false);
    }
  }

  async function backupNow() {
    setCloudBusy(true);
    try {
      const payload = await exportBackup();
      if (!payload) return flash("Gagal menyusun cadangan.");
      const err = await cloudUpload(JSON.parse(payload));
      flash(err ?? "Cadangan terunggah ✓");
    } finally {
      setCloudBusy(false);
    }
  }

  async function restoreFromCloud() {
    if (!cloudPw) return flash("Masukkan kata sandi untuk membuka cadangan.");
    setCloudBusy(true);
    try {
      const payload = await cloudDownload();
      if (!payload) return flash("Belum ada cadangan di awan.");
      const err = await importBackup(payload, cloudPw);
      flash(err ?? "Data dipulihkan dari cadangan ✓");
      if (!err) setCloudPw("");
    } finally {
      setCloudBusy(false);
    }
  }

  async function removeCloudBackup() {
    if (!window.confirm("Hapus cadangan dari awan? Data lokal tetap aman.")) return;
    setCloudBusy(true);
    try {
      const err = await cloudDelete();
      flash(err ?? "Cadangan awan dihapus.");
    } finally {
      setCloudBusy(false);
    }
  }

  async function disconnectCloud() {
    await cloudDisconnect();
    setCloudEmail(null);
    flash("Cadangan awan diputus (file di awan tetap ada).");
  }

  const version = process.env.NEXT_PUBLIC_APP_VERSION ?? "dev";
  const age = (() => {
    if (!state.profile.birthDate) return null;
    const [y, m, d] = state.profile.birthDate.split("-").map(Number);
    if (!y) return null;
    const now = new Date();
    let a = now.getFullYear() - y;
    if (now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d)) a--;
    return a;
  })();

  const r = state.settings.reminders;

  return (
    <div className="space-y-5">
      {toast && (
        <div className="pointer-events-none fixed inset-x-0 top-20 z-50 flex justify-center px-4">
          <p className="pop glass-quiet max-w-sm px-4 py-2.5 text-center text-[0.83rem] font-medium">
            {toast}
          </p>
        </div>
      )}

      <Reveal>
        <h1 className="display text-3xl">Pengaturan</h1>
        <p className="mt-2 text-sm text-[color:var(--text-muted)]">
          Profil, gaya AI, pengingat, privasi, dan bantuan.
        </p>
      </Reveal>

      {/* ---- profil ---- */}
      <Card title="Profil" delay={80}>
        <div className="space-y-4">
          <div>
            <label htmlFor="nick" className="text-sm font-medium">
              Nama panggilan
            </label>
            <div className="mt-2 flex gap-2">
              <input
                id="nick"
                className="field flex-1"
                value={nicknameDraft}
                onChange={(e) => setNicknameDraft(e.target.value)}
                maxLength={30}
              />
              <button onClick={saveNickname} className="btn btn-quiet !py-2.5 !px-5 text-sm">
                {savedNick ? "Tersimpan ✓" : "Simpan"}
              </button>
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] px-3.5 py-3">
              <dt className="text-[0.72rem] uppercase tracking-wider text-[color:var(--text-faint)]">
                Email
              </dt>
              <dd className="mt-1 truncate font-medium">{state.email}</dd>
            </div>
            <div className="rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] px-3.5 py-3">
              <dt className="text-[0.72rem] uppercase tracking-wider text-[color:var(--text-faint)]">
                Usia
              </dt>
              <dd className="mt-1 font-medium">
                {age !== null ? `${age} tahun · 18+ terverifikasi` : "—"}
              </dd>
            </div>
            <div className="rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] px-3.5 py-3">
              <dt className="text-[0.72rem] uppercase tracking-wider text-[color:var(--text-faint)]">
                Zona waktu
              </dt>
              <dd className="mt-1 truncate font-medium">{state.profile.timezone}</dd>
            </div>
            <div className="rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] px-3.5 py-3">
              <dt className="text-[0.72rem] uppercase tracking-wider text-[color:var(--text-faint)]">
                Bahasa
              </dt>
              <dd className="mt-1 font-medium">
                Indonesia <span className="text-[color:var(--text-faint)]">· EN menyusul</span>
              </dd>
            </div>
          </dl>
        </div>
      </Card>

      {/* ---- tampilan ---- */}
      <Card title="Tampilan" delay={140}>
        <div className="flex gap-2">
          {(["dark", "light"] as const).map((theme) => (
            <button
              key={theme}
              onClick={() => patch((s) => void (s.settings.theme = theme))}
              data-selected={state.settings.theme === theme}
              className="choice flex-1 !rounded-xl text-center"
            >
              <span className="text-sm font-semibold">
                {theme === "dark" ? "Gelap (hutan)" : "Terang (kertas)"}
              </span>
            </button>
          ))}
        </div>
      </Card>

      {/* ---- gaya AI ---- */}
      <Card title="Gaya AI pendamping" delay={180}>
        <div className="space-y-2">
          {aiStyles.map((style) => (
            <button
              key={style.id}
              onClick={() => patch((s) => void (s.settings.aiStyle = style.id))}
              data-selected={state.settings.aiStyle === style.id}
              className="choice w-full"
            >
              <span className="text-sm font-semibold">{style.label}</span>
              <span className="mt-0.5 block text-[0.8rem] text-[color:var(--text-muted)]">
                {style.desc}
              </span>
            </button>
          ))}
        </div>
        <div className="mt-3 border-t border-[color:var(--border)] pt-1">
          <Toggle
            checked={state.settings.quoteEnabled}
            onChange={(v) => patch((s) => void (s.settings.quoteEnabled = v))}
            label="Kutipan motivasi harian"
            desc="Satu kutipan per hari di Beranda, dari tokoh terverifikasi atau Catatan Diriku."
          />
        </div>
      </Card>

      {/* ---- pengingat ---- */}
      <Card title="Pengingat cerdas" delay={220}>
        <Toggle
          checked={r.enabled}
          onChange={(v) => patch((s) => void (s.settings.reminders.enabled = v))}
          label="Aktifkan pengingat"
          desc="Mengikuti jam kebiasaanmu — bukan jam acak."
        />

        <div className="mt-3 rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm">
              <p className="font-medium">Notifikasi peramban</p>
              <p className="text-[0.78rem] text-[color:var(--text-muted)]">
                {notif === "ya"
                  ? "Aktif — pengingat hari ini sudah dijadwalkan."
                  : notif === "ditolak"
                    ? "Ditolak peramban. Izinkan lewat pengaturan situs peramban."
                    : notif === "tak-ada"
                      ? "Peramban ini tidak mendukung notifikasi."
                      : "Berikan izin agar pengingat tampil di luar tab."}
              </p>
            </div>
            {notif === "default" && (
              <button onClick={() => void enableNotif()} className="btn btn-primary !py-2 !px-4 text-sm">
                Izinkan notifikasi
              </button>
            )}
          </div>
          <p className="mt-3 text-[0.74rem] leading-relaxed text-[color:var(--text-faint)]">
            Jujur soal batasnya: notifikasi browser berbunyi selama tab terbuka. Mode
            pasang-ke-layar-utama (PWA) memperluasnya; pengingat email adalah cadangan
            di rilis berikutnya.
          </p>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="maxrem" className="text-sm font-medium">
              Maksimal pengingat per hari: <span className="text-[color:var(--accent)]">{r.maxPerDay}</span>
            </label>
            <input
              id="maxrem"
              type="range"
              min={1}
              max={5}
              value={r.maxPerDay}
              onChange={(e) =>
                patch((s) => void (s.settings.reminders.maxPerDay = Number(e.target.value)))
              }
              className="mt-2.5 w-full accent-[color:var(--accent)]"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="qs" className="text-sm font-medium">
                Jam tenang mulai
              </label>
              <input
                id="qs"
                type="time"
                className="field mt-2"
                value={r.quietStart}
                onChange={(e) =>
                  patch((s) => void (s.settings.reminders.quietStart = e.target.value))
                }
              />
            </div>
            <div>
              <label htmlFor="qe" className="text-sm font-medium">
                sampai
              </label>
              <input
                id="qe"
                type="time"
                className="field mt-2"
                value={r.quietEnd}
                onChange={(e) =>
                  patch((s) => void (s.settings.reminders.quietEnd = e.target.value))
                }
              />
            </div>
          </div>
        </div>

        <div className="mt-3 border-t border-[color:var(--border)]">
          <Toggle
            checked={r.habits}
            onChange={(v) => patch((s) => void (s.settings.reminders.habits = v))}
            label="Pengingat kebiasaan"
          />
          <Toggle
            checked={r.why}
            onChange={(v) => patch((s) => void (s.settings.reminders.why = v))}
            label="Pengingat alasan terbesar (Why)"
            desc="Tampil saat streak bolong atau mood rendah."
          />
          <Toggle
            checked={r.weekly}
            onChange={(v) => patch((s) => void (s.settings.reminders.weekly = v))}
            label="Pengingat evaluasi mingguan"
          />
        </div>
      </Card>

      {/* ---- data & privasi ---- */}
      <Card title="Data & privasi" delay={260}>
        <div className="space-y-2.5">
          <Link href="/laporan" className="btn btn-quiet w-full !justify-start">
            ⬗ Cetak laporan pengenalan diri (PDF)
          </Link>
          <button onClick={() => exportJSON(state)} className="btn btn-quiet w-full !justify-start">
            ⬇ Unduh semua data (JSON)
          </button>
          <button onClick={() => exportHabitCSV(state)} className="btn btn-quiet w-full !justify-start">
            ⬇ Unduh riwayat kebiasaan (CSV)
          </button>
          <button onClick={() => exportMoodCSV(state)} className="btn btn-quiet w-full !justify-start">
            ⬇ Unduh riwayat mood (CSV)
          </button>
        </div>
        <p className="mt-3 text-[0.76rem] leading-relaxed text-[color:var(--text-faint)]">
          File berisi data terenkripsi yang sudah dibuka — simpan di tempat aman.{" "}
          <Link href="/privasi" className="underline underline-offset-2">
            Kebijakan Privasi
          </Link>
        </p>

        <div className="mt-5 space-y-2.5 border-t border-[color:var(--border)] pt-4">
          <button onClick={() => void revokeConsent()} className="btn btn-ghost w-full !justify-start !text-[color:var(--clay)]">
            Cabut persetujuan data sensitif
          </button>
          <button onClick={() => void deleteAccount()} className="btn btn-danger w-full !justify-start">
            🗑 Hapus akun &amp; seluruh data
          </button>
        </div>
      </Card>

      {/* ---- cadangan awan ---- */}
      <Card title="Cadangan awan (opsional)" delay={280}>
        {!cloudConfigured ? (
          <p className="text-sm leading-relaxed text-[color:var(--text-muted)]">
            Fitur ini belum dikonfigurasi pada instalasi ini. Aplikasi tetap berfungsi
            penuh secara lokal.
          </p>
        ) : (
          <>
            <p className="text-sm leading-relaxed text-[color:var(--text-muted)]">
              Salinan terenkripsi dari data di perangkatmu, disimpan di Supabase milikmu
              sendiri. Payload hanya bisa dibuka dengan kata sandi — server tidak punya
              kuncinya.
            </p>

            <div className="mt-3.5 rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] px-4 py-3 text-sm">
              Status:{" "}
              {cloudEmail ? (
                <strong className="text-[color:var(--good)]">
                  tersambung sebagai {cloudEmail}
                </strong>
              ) : (
                <span className="text-[color:var(--text-muted)]">belum tersambung</span>
              )}
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <input
                type="password"
                className="field !w-44 flex-1"
                placeholder="Kata sandi akun"
                value={cloudPw}
                onChange={(e) => setCloudPw(e.target.value)}
                autoComplete="current-password"
              />
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {!cloudEmail ? (
                <button
                  onClick={() => void connectAndBackup()}
                  disabled={cloudBusy}
                  className="btn btn-primary !py-2.5 text-sm"
                >
                  {cloudBusy ? "Menyambungkan…" : "Sambungkan & cadangkan"}
                </button>
              ) : (
                <>
                  <button
                    onClick={() => void backupNow()}
                    disabled={cloudBusy}
                    className="btn btn-primary !py-2.5 text-sm"
                  >
                    Cadangkan sekarang
                  </button>
                  <button
                    onClick={() => void restoreFromCloud()}
                    disabled={cloudBusy}
                    className="btn btn-quiet !py-2.5 text-sm"
                  >
                    Pulihkan
                  </button>
                  <button
                    onClick={() => void removeCloudBackup()}
                    disabled={cloudBusy}
                    className="btn btn-ghost !py-2.5 text-sm"
                  >
                    Hapus cadangan
                  </button>
                  <button
                    onClick={() => void disconnectCloud()}
                    className="btn btn-ghost !py-2.5 text-sm"
                  >
                    Putuskan
                  </button>
                </>
              )}
            </div>
            <p className="mt-3 text-[0.74rem] leading-relaxed text-[color:var(--text-faint)]">
              Gunakan kata sandi yang sama dengan akun lokal agar kunci enkripsinya
              cocok. Cadangan bersifat opsional — cabut kapan saja.
            </p>
          </>
        )}
      </Card>

      {/* ---- bantuan ---- */}
      <Card title="Bantuan" delay={300}>
        <div className="space-y-2.5">
          <Link href="/bantuan" className="btn btn-ghost w-full !justify-start">
            🆘 Pusat bantuan &amp; kontak darurat
          </Link>
          <Link href="/chat" className="btn btn-quiet w-full !justify-start">
            💬 Buka pendamping AI
          </Link>
          <Link href="/syarat" className="btn btn-quiet w-full !justify-start">
            📄 Syarat penggunaan
          </Link>
        </div>
      </Card>

      {/* ---- akun & tentang ---- */}
      <Reveal delay={340} className="glass-quiet flex items-center justify-between p-5">
        <div className="min-w-0">
          <p className="truncate font-semibold">{state.profile.nickname}</p>
          <p className="truncate text-sm text-[color:var(--text-muted)]">{state.email}</p>
          <p className="mt-1 text-[0.72rem] text-[color:var(--text-faint)]">
            Diriku v{version} · mode lokal · data terenkripsi
          </p>
        </div>
        <button onClick={() => void logout()} className="btn btn-ghost !py-2 !px-4 text-sm shrink-0">
          Keluar
        </button>
      </Reveal>

      <p className="pb-2 text-center text-[0.74rem] leading-relaxed text-[color:var(--text-faint)]">
        Diriku bukan alat diagnosis, terapi, atau layanan darurat.
        <br />
        Untuk keadaan darurat: 112 · Healing119: 119 ekstensi 8.
      </p>
    </div>
  );
}
