# Diriku 🌱

**Kenali dirimu, nyalakan lagi semangat berubah — lewat langkah kecil.**

Web app pengenalan diri untuk dewasa (18+) dengan laporan reflektif tentang kepribadian, minat, dan kemungkinan arah karier. Jawaban asesmen juga mencatat hobi serta bidang pekerjaan impian dan dapat diekspor sebagai PDF untuk bahan diskusi bersama psikolog. Aplikasi tidak lagi menyusun jadwal otomatis dari asesmen.

> **Bukan tes psikologi tervalidasi, diagnosis, terapi, atau layanan darurat.** Isi laporan harus ditinjau psikolog berlisensi untuk interpretasi profesional. Untuk keadaan darurat:
> **112** · Healing119 Kemenkes: **119 ekstensi 8** (healing119.id).

## ✨ Fitur (sesuai PRD)

| Kebutuan | Status |
| --- | --- |
| Daftar/masuk lokal, verifikasi 18+, persetujuan eksplisit | ✅ FR-01/03 |
| Asesmen reflektif (minat, butir Big Five/RIASEC, kekuatan, nilai, hobi & bidang impian) | ✅ Diriku 1.2.0 |
| Asesmen Tipe 2 (emosi, pola, hambatan, motivasi, kesiapan) | ✅ FR-05 |
| Jeda & lanjut asesmen (tersimpan otomatis) | ✅ FR-06 |
| Laporan profil, minat karier, keterampilan eksplorasi & refleksi suasana hati | ✅ Diriku 1.2.0 |
| Penyusunan jadwal otomatis dari asesmen | — Tidak digunakan di alur saat ini |
| Kebiasaan + versi 2 menit | ✅ FR-10 |
| Streak + jeda pemulihan (freeze), XP, level, lencana | ✅ FR-11 |
| "Alasan Terbesar Saya" & pengingat saat menurun | ✅ FR-12 |
| Pengingat cerdas (jam kebiasaan, batas harian, jam tenang) | ✅ FR-13 |
| Mood harian + jurnal bebas/terpandu (terenkripsi) | ✅ FR-14 |
| Chat AI pendamping & pelatih dengan konteks profil | ✅ FR-15 |
| Deteksi krisis 2 lapis + mode penanganan krisis | ✅ FR-16 |
| Evaluasi mingguan + keputusan terapkan/tidak | ✅ FR-17 |
| Laporan refleksi dapat dicetak/disimpan sebagai PDF + ekspor data JSON/CSV | ✅ Diriku 1.2.0 |
| Hapus akun & seluruh data | ✅ FR-19 |
| Gaya AI, pengingat, tema gelap/terang | ✅ FR-20 |
| Ulang asesmen + riwayat perbandingan | ✅ FR-21 |
| PWA (ikon layar utama, mode luring) | ✅ FR-23 |
| Pusat bantuan & kontak darurat | ✅ FR-24 |
| Tab bar: Beranda · Laporan · Evaluasi · Pengaturan | ✅ Diriku 1.2.0 |
| Beranda: aktivitas dari AI + alasan + progres/streak/Why | ✅ FR-26 |
| Kutipan harian (pustaka kurasi; adapter API siap) | ✅ FR-27/29 |

## 🛠 Teknologi

- **Next.js 16** (App Router, Turbopack) + **React 19** + **TypeScript**
- **Tailwind CSS v4** + design system custom (kaca/hijau hutan, animasi kurva kustom)
- **Local-first**: IndexedDB + **PBKDF2-SHA256 (210rb iterasi)** untuk kata sandi,
  **AES-GCM 256** untuk jurnal/jawaban asesmen/percakapan (FR: terenkripsi tanpa kunci)
- Analisis profil, RIASEC dan ringkasan laporan memakai penskoran deterministik/offline; bukan AI generatif.
- Skrining suasana hati dua butir bergaya PHQ-2 hanya untuk indikasi tindak lanjut, bukan diagnosis.
- **Supabase** (opsional): cadangan awan terenkripsi + RLS per pengguna
- **PWA**: manifest + service worker (mode luring)

## 📁 Struktur singkat

```
src/
├── app/
│   ├── page.tsx              # landing (SEO)
│   ├── daftar|masuk/         # autentikasi lokal
│   ├── sitemap.ts robots.ts  # SEO teknis
│   ├── opengraph-image.tsx   # gambar OG otomatis
│   └── (app)/                # area terproteksi (AppProvider + kunci aplikasi)
│       ├── onboarding|hasil|chat|laporan/
│       └── (tabs)/           # beranda, jadwal, evaluasi, pengaturan + tab bar
├── lib/
│   ├── crypto.ts db.ts auth.ts store.tsx   # fondasi data & keamanan
│   ├── assessment/           # bank soal + penilaian
│   ├── ai/                   # jadwal, chat, krisis, evaluasi mingguan
│   ├── gamification.ts quotes.ts reminders.ts export.ts cloud.ts
├── components/               # motion (reveal), tabbar, radar, crisis-panel, ...
public/                       # manifest, sw.js, ikon
```

## 🚀 Menjalankan

```bash
npm install
cp .env.example .env.local   # isi nilai Supabase (opsional) & site URL
npm run dev                  # http://localhost:3000
npm run build && npm start   # produksi
```

### Variabel lingkungan

| Variabel | Fungsi |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | URL publik untuk canonical/sitemap |
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Cadangan awan (opsional) |
| `NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED` | Aktifkan tombol Google (butuh OAuth di Supabase) |

## 📌 Strategi versi, commit & tag (rollback)

Setiap rilis resmi di-commit dengan **pesan berawalan versi** dan dapat ditandai tag:

| Tag | Arti |
| --- | --- |
| `v0.x.y` | Rilis stabil — **selalu dalam kondisi build lolos** dan bisa dijalankan |
| `ex-v0.x.y` | **Eksperimen historis** — perubahan percobaan; boleh tidak stabil |
| `v1.2.0` | Laporan pengenalan diri dan alur asesmen reflektif resmi |
| `v1.0.0` | Rilis stabil pertama |

### Jika eksperimen bermasalah → rollback

```bash
# lihat riwayat tag
git tag -l

# 1) kembali ke versi stabil terakhir yang masih jalan
git switch -c hotfix v0.11.0        # atau: git checkout v0.11.0

# 2) (opsional) revert commit eksperimen di branch utama
git revert <sha-commit-eksperimen>

# 3) push hasil rollback
git push origin hotfix
```

Di **Vercel**: buka menu Deployments → pilih deployment pada tag stabil → *Redeploy*.
Deployment lama tidak pernah terhapus, sehingga rollback = memilih deployment lama.

## ☁️ Deploy

- **Vercel** — proyek `diriku`, framework Next.js, branch `arena/12fa2dbe-diriku`.
- Setel environment variables di Vercel (Settings → Environment Variables) untuk
  `NEXT_PUBLIC_SUPABASE_*` agar cadangan awan aktif di produksi.
- **Supabase** (proyek `diriku`, region ap-southeast-1): tabel `diriku_backups`
  dengan RLS `auth.uid() = user_id`.

## 🔐 Keamanan & privasi (ringkas)

- Kata sandi: hash PBKDF2-SHA256 + salt — tidak pernah disimpan sebagai teks asli.
- Jurnal, jawaban asesmen, percakapan AI, dan Why: terenkripsi AES-GCM dengan kunci
  dari kata sandi; tanpa kata sandi, penyimpanan tidak terbaca.
- Sesi: kunci hidup di tab aktif (sessionStorage); tutup tab = aplikasi terkunci.
- Batas percobaan masuk (5x → jeda 5 menit), hapus akun total, cabut persetujuan.
- Tanpa analitik pihak ketiga.

## 📜 Lisensi konten asesmen

Butir asesmen disusun sendiri sebagai inspirasi kerangka ilmiah (Big Five OCEAN,
RIASEC/Holland, kekuatan karakter, nilai) — **bukan tes psikologi baku** dan bukan
klaim lisensi kerangka pihak ketiga. Tinjauan psikolog disarankan sebelum rilis publik.
