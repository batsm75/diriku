import Link from "next/link";
import { Reveal, MaskHeading } from "@/components/reveal";
import { Wordmark, LogoMark } from "@/components/logo";
import {
  IconCompass,
  IconCalendar,
  IconFlame,
  IconQuote,
  IconChat,
  IconShield,
  IconMoon,
  IconChart,
  IconDownload,
  IconOffline,
  IconSpark,
  IconPhone,
} from "@/components/icons";

const faqs = [
  {
    q: "Apakah Diriku aplikasi terapi atau diagnosis?",
    a: "Bukan. Diriku adalah teman pengenalan diri dan pendamping kebiasaan. Hasil asesmen adalah gambaran diri, bukan vonis atau diagnosis. Untuk masalah berat dan berkepanjangan, Diriku akan mengarahkan Anda ke tenaga profesional.",
  },
  {
    q: "Berapa lama proses pengenalan dirinya?",
    a: "Sekitar beberapa menit. Versi eksperimen ini memakai butir refleksi buatan sendiri, belum tervalidasi sebagai instrumen psikologi baku. Hasil bukan diagnosis dan harus ditinjau psikolog.",
  },
  {
    q: "Bagaimana Diriku menjaga data saya?",
    a: "Data disimpan di perangkat Anda sendiri (mode lokal), dan jawaban asesmen, jurnal, serta percakapan AI dienkripsi — hanya bisa dibuka dengan kunci dari kata sandi Anda. Cadangan ke awan bersifat opsional dan dapat dicabut kapan saja.",
  },
  {
    q: "Apa itu versi 2 menit?",
    a: "Setiap kebiasaan punya versi terkecil yang selesai dalam ±2 menit — misalnya 'baca 2 halaman' alih-alih 'belajar 2 jam'. Saat semangat turun, Anda tetap boleh menyentuh versi 2 menit agar benang kebiasaan tidak putus.",
  },
  {
    q: "Apa yang terjadi kalau saya melewatkan sehari?",
    a: "Tidak ada hukuman. Streak Anda punya jeda pemulihan (streak freeze), lalu Diriku menawarkan 'mulai ulang kecil' dan mengingatkan kembali alasan terbesar Anda, bukan menyalahkan.",
  },
  {
    q: "Apakah bisa dipasang di layar utama ponsel?",
    a: "Bisa. Diriku berupa PWA — pasang dari browser ponsel Anda dan buka laporan pengenalan diri. Fitur offline bergantung pada data yang tersimpan di perangkat.",
  },
];

const steps = [
  { t: "Daftar & persetujuan", d: "Verifikasi usia 18+, persetujuan eksplisit atas data sensitif." },
  { t: "Minat, hobi, nilai", d: "Aktivitas yang bikin Anda bersemangat dan nilai hidup yang dipegang." },
  { t: "Kepribadian", d: "Lima dimensi Big Five — sepuluh pernyataan singkat." },
  { t: "Minat karier & kekuatan", d: "Refleksi RIASEC, hobi, bidang impian, dan keterampilan yang dapat dieksplorasi." },
  { t: "Refleksi suasana hati", d: "Pertanyaan suasana hati dua minggu terakhir untuk bahan diskusi, bukan diagnosis." },
  { t: "Hambatan & alasan terbesar", d: "Mengapa dulu berhenti, dan mengapa kini ingin berubah." },
  { t: "Hobi & pekerjaan impian", d: "Tulis sendiri kegiatan yang disukai dan bidang yang ingin dijajaki." },
  { t: "Laporan pengenalan diri", d: "Baca analisis reflektif dan simpan/cetak laporan sebagai PDF untuk ditinjau psikolog." },
];

const features = [
  {
    icon: IconCompass,
    t: "Profil diri yang terasa nyata",
    d: "Skor Big Five, kode minat RIASEC tiga huruf, kekuatan, nilai, pola energi, dan peta hambatan — dijelaskan dengan bahasa sehari-hari, bukan jargon tes.",
  },
  {
    icon: IconCalendar,
    t: "Laporan analisis yang bisa disimpan",
    d: "Ringkasan reflektif tentang kepribadian, minat, arah karier, keterampilan eksplorasi, serta jawaban terbuka tentang hobi dan pekerjaan impian. Cetak atau simpan ke PDF untuk dibawa saat konsultasi.",
  },
  {
    icon: IconFlame,
    t: "Streak yang tidak kejam",
    d: "Satu hari terlewat tidak menghapus semangat: ada jeda pemulihan, lalu 'mulai ulang kecil'. Poin, level, dan lencana terikat kemajuan nyata.",
  },
  {
    icon: IconQuote,
    t: "Alasan Terbesar Saya",
    d: "Anda menulis alasan berubah sekali. Saat semangat menurun — dua hari absen atau mood rendah — Diriku mengembalikannya, bukan notifikasi kosong.",
  },
  {
    icon: IconChat,
    t: "Pendamping & pelatih",
    d: "Ngobrol dengan AI yang mengenal profil Anda: menenangkan saat lelah, menagih progres dengan hangat, memecah target besar jadi langkah kecil.",
  },
  {
    icon: IconShield,
    t: "Mode krisis yang sungguh-sungguh",
    d: "Pesan bertanda krisis langsung menghentikan saran produktivitas, menampilkan kontak bantuan (112, Healing119), dan mendorong Anda menghubungi orang tepercaya.",
  },
  {
    icon: IconMoon,
    t: "Mood & jurnal harian",
    d: "Check-in singkat, jurnal bebas atau terpandu, grafik pola mood — semuanya terenkripsi dan tidak pernah dibaca orang lain.",
  },
  {
    icon: IconChart,
    t: "Evaluasi mingguan",
    d: "Ringkasan refleksi dan jawaban asesmen yang dapat dibaca bersama psikolog; bukan diagnosis atau rekomendasi klinis.",
  },
  {
    icon: IconOffline,
    t: "PWA: luring & hemat data",
    d: "Pasang di layar utama dan akses laporan pengenalan diri. Cadangan ke awan bersifat opsional.",
  },
];

const principles = [
  { t: "Aman dulu", d: "Tidak mendiagnosis, tidak menggantikan profesional, siap mengarahkan ke bantuan saat krisis." },
  { t: "Mulai kecil", d: "Setiap rencana punya versi 2 menit agar mudah dimulai — bahkan di hari terberat." },
  { t: "Tidak menghakimi", d: "Gagal sehari bukan gagal. Fokus kami kembali ke jalan, bukan hukuman." },
  { t: "Privat", d: "Data sensitif terenkripsi di perangkat Anda. Hak unduh dan hapus selalu tersedia." },
];

function Ico({ icon: Icon }: { icon: typeof IconCompass }) {
  return (
    <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[color-mix(in_srgb,var(--accent)_14%,transparent)] text-[color:var(--accent)]">
      <Icon />
    </span>
  );
}

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: "Diriku",
        url: "/",
        applicationCategory: "HealthApplication",
        operatingSystem: "Web",
        inLanguage: "id",
        description:
          "Aplikasi refleksi diri eksperimental dengan laporan minat karier dan kepribadian untuk ditinjau psikolog. Bukan tes tervalidasi, diagnosis, atau terapi.",
        offers: { "@type": "Offer", price: "0", priceCurrency: "IDR" },
        browserRequirements: "Mendukung browser modern",
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="sticky top-0 z-40 border-b border-[color:var(--border)] bg-[color-mix(in_srgb,var(--bg)_78%,transparent)] backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Link href="/" aria-label="Diriku — beranda">
            <Wordmark />
          </Link>
          <nav className="hidden items-center gap-7 text-sm text-[color:var(--text-muted)] md:flex">
            <a href="#fitur" className="link-draw">Fitur</a>
            <a href="#cara" className="link-draw">Cara kerja</a>
            <a href="#prinsip" className="link-draw">Prinsip</a>
            <a href="#faq" className="link-draw">Tanya jawab</a>
          </nav>
          <div className="flex items-center gap-2.5">
            <Link href="/masuk" className="btn btn-ghost hidden sm:inline-flex !py-2.5 !px-5">
              Masuk
            </Link>
            <Link href="/daftar" className="btn btn-primary !py-2.5 !px-5">
              Mulai gratis
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* ---------- HERO ---------- */}
        <section className="relative mx-auto max-w-6xl px-5 pb-20 pt-14 md:pt-20">
          <div className="grid items-center gap-14 md:grid-cols-[1.05fr_0.95fr]">
            <div>
              <Reveal delay={0}>
                <span className="inline-flex items-center gap-2 rounded-full border border-[color:var(--border)] bg-[color:var(--surface)] px-3.5 py-1.5 text-[0.78rem] font-medium tracking-wide text-[color:var(--text-muted)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[color:var(--amber)]" />
                  Gratis · Bisa dipasang di ponsel · Data di tanganmu
                </span>
              </Reveal>

              <h1 className="display mt-6 text-[clamp(2.4rem,6vw,4.1rem)]">
                <MaskHeading
                  className="display"
                  lines={["Niat besar sering padam", "di tengah jalan."]}
                  delay={120}
                />
                <span className="mt-1 block">
                  <span
                    className="mask-line is-in"
                    style={{ ["--d" as string]: "360ms" } as React.CSSProperties}
                  >
                    <span
                      className="display-italic text-[color:var(--accent)]"
                      style={{ ["--d" as string]: "360ms" } as React.CSSProperties}
                    >
                      Diriku nyalakan lagi —
                    </span>
                  </span>
                  <span
                    className="mask-line is-in"
                    style={{ ["--d" as string]: "470ms" } as React.CSSProperties}
                  >
                    <span style={{ ["--d" as string]: "470ms" } as React.CSSProperties}>
                      lewat langkah kecil.
                    </span>
                  </span>
                </span>
              </h1>

              <Reveal delay={560}>
                <p className="mt-6 max-w-xl text-[1.05rem] leading-relaxed text-[color:var(--text-muted)]">
                  Kenali minat, kepribadian, dan hambatanmu lewat asesmen reflektif. Diriku
                  menyusun laporan tentang kemungkinan arah karier yang bisa kamu bawa untuk ditinjau psikolog. Kamu juga dapat mencatat <em className="display-italic text-[color:var(--text)]">alasan terbesarmu</em> untuk berubah.
                </p>
              </Reveal>

              <Reveal delay={680}>
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link href="/daftar" className="btn btn-primary">
                    Mulai mengenal diriku
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <path d="M3 8h9m0 0-3.5-3.5M12 8l-3.5 3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </Link>
                  <Link href="/masuk" className="btn btn-ghost">
                    Sudah punya akun
                  </Link>
                </div>
              </Reveal>

              <Reveal delay={800}>
                <p className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[0.8rem] text-[color:var(--text-faint)]">
                  <span>Bukan diagnosis</span>
                  <span className="h-3 w-px bg-[color:var(--border-strong)]" />
                  <span>Bukan pengganti terapi</span>
                  <span className="h-3 w-px bg-[color:var(--border-strong)]" />
                  <span>Jawaban asesmen terenkripsi</span>
                </p>
              </Reveal>
            </div>

            {/* Visual: orb bernapas + kartu kaca mini */}
            <div className="relative mx-auto w-full max-w-[430px]" aria-hidden="true">
              <div className="relative aspect-square">
                <div className="orb-ring absolute inset-0 rounded-full border border-[color:var(--accent)] opacity-40" />
                <div className="breathe absolute inset-[12%] rounded-full bg-[radial-gradient(circle_at_35%_30%,rgba(185,220,201,0.5),rgba(46,110,87,0.32)_55%,transparent_75%)] blur-[2px]" />
                <div className="breathe absolute inset-[26%] rounded-full bg-[radial-gradient(circle_at_40%_35%,rgba(233,162,59,0.35),transparent_70%)] blur-xl" />
                {[0, 1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className="drift absolute h-1.5 w-1.5 rounded-full bg-[color:var(--accent)] opacity-60"
                    style={{
                      left: `${18 + i * 16}%`,
                      top: `${22 + ((i * 23) % 46)}%`,
                      animationDuration: `${6 + i * 1.7}s`,
                      animationDelay: `${i * 1.1}s`,
                    }}
                  />
                ))}
              </div>

              <Reveal delay={900} className="absolute inset-x-2 bottom-1">
                <div className="glass px-5 py-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[0.72rem] uppercase tracking-[0.16em] text-[color:var(--text-faint)]">
                        Hari ke-12 · konsisten
                      </p>
                      <p className="display mt-1 text-lg">Belajar pagi 25 menit</p>
                    </div>
                    <span className="flame inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[color:var(--amber-soft)] text-[color:var(--amber)]">
                      <IconFlame width="20" height="20" />
                    </span>
                  </div>
                  <div className="mt-3.5 h-1.5 overflow-hidden rounded-full bg-[color:var(--surface-strong)]">
                    <div className="h-full w-[70%] rounded-full bg-[linear-gradient(90deg,var(--accent),var(--amber))]" />
                  </div>
                  <p className="mt-2.5 text-[0.8rem] text-[color:var(--text-muted)]">
                    “Aku mau lulus tepat waktu dan bikin bangga keluargaku.”
                  </p>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ---------- MASALAH ---------- */}
        <section className="mx-auto max-w-6xl px-5 py-16">
          <MaskHeading
            className="display text-[clamp(1.7rem,3.6vw,2.5rem)]"
            lines={["Kami kenal tiga wajah dari satu masalah yang sama."]}
          />
          <div className="mt-9 grid gap-5 md:grid-cols-3">
            {[
              {
                t: "Si Niat Besar",
                d: "Sudah beberapa kali mencoba berubah — selalu berhenti di tengah jalan, lalu menyalahkan diri sendiri.",
                tag: "Semangat awal melemah",
              },
              {
                t: "Si Bingung Arah",
                d: "Belum yakin minat, bakat, dan jalur karier, sehingga setiap langkah terasa asal dan mudah batal.",
                tag: "Tanpa arah",
              },
              {
                t: "Si Lelah",
                d: "Sering stres dan kehilangan tenaga, butuh dukungan emosional ringan serta rutinitas yang tidak menuntut.",
                tag: "Kehabisan energi",
              },
            ].map((p, i) => (
              <Reveal key={p.t} delay={i * 120} className="glass p-6">
                <span className="text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-[color:var(--amber)]">
                  {p.tag}
                </span>
                <h3 className="display mt-3 text-xl">{p.t}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[color:var(--text-muted)]">
                  {p.d}
                </p>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ---------- CARA KERJA ---------- */}
        <section id="cara" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <MaskHeading
              className="display text-[clamp(1.7rem,3.6vw,2.5rem)]"
              lines={["Delapan langkah, kurang dari 5 menit."]}
            />
            <Reveal>
              <p className="max-w-sm text-sm text-[color:var(--text-muted)]">
                Boleh dijeda kapan saja. Langkah wajib hanya dua: minat-hobi dan alasan
                terbesar. Sisanya dilanjutkan dalam 7 hari bila perlu.
              </p>
            </Reveal>
          </div>

          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <Reveal key={s.t} delay={(i % 4) * 90} className="glass-quiet relative p-5">
                <span className="display text-[0.95rem] text-[color:var(--amber)]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-2 text-[0.98rem] font-semibold">{s.t}</h3>
                <p className="mt-1.5 text-[0.83rem] leading-relaxed text-[color:var(--text-muted)]">
                  {s.d}
                </p>
              </Reveal>
            ))}
          </ol>
        </section>

        {/* ---------- FITUR ---------- */}
        <section id="fitur" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-16">
          <MaskHeading
            className="display text-[clamp(1.7rem,3.6vw,2.5rem)]"
            lines={["Satu aplikasi untuk: mengenal, merencana, menjaga."]}
          />
          <div className="mt-9 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {features.map((f, i) => (
              <Reveal key={f.t} delay={(i % 3) * 110} className="glass group p-6">
                <Ico icon={f.icon} />
                <h3 className="display mt-4 text-[1.12rem]">{f.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[color:var(--text-muted)]">
                  {f.d}
                </p>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ---------- PRINSIP ---------- */}
        <section id="prinsip" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-16">
          <div className="glass relative overflow-hidden p-8 md:p-10">
            <div
              className="breathe pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(185,220,201,0.22),transparent_70%)]"
              aria-hidden="true"
            />
            <MaskHeading
              className="display text-[clamp(1.6rem,3.2vw,2.2rem)]"
              lines={["Empat prinsip yang tidak kami tawar."]}
            />
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {principles.map((p, i) => (
                <Reveal key={p.t} delay={i * 100}>
                  <div className="border-l-2 border-[color:var(--accent)] pl-4">
                    <h3 className="font-semibold">{p.t}</h3>
                    <p className="mt-1.5 text-[0.85rem] leading-relaxed text-[color:var(--text-muted)]">
                      {p.d}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- KESELAMATAN ---------- */}
        <section className="mx-auto max-w-6xl px-5 py-16">
          <div className="grid gap-6 md:grid-cols-[1.2fr_1fr]">
            <Reveal className="glass p-7">
              <span className="inline-flex items-center gap-2 text-[0.75rem] font-semibold uppercase tracking-[0.18em] text-[color:var(--danger)]">
                <IconShield width="16" height="16" /> Batas & keselamatan
              </span>
              <h2 className="display mt-3 text-2xl">
                Diriku bukan layanan darurat, dan kami jujur soal itu.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[color:var(--text-muted)]">
                Jika Anda berada dalam bahaya atau memiliki pikiran untuk menyakiti diri
                sendiri, hentikan aplikasi ini dan hubungi bantuan sekarang. Deteksi krisis
                Diriku bekerja dua lapis — aturan kata kunci dan pendampingan percakapan —
                dan akan langsung menampilkan kontak di bawah.
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <a href="tel:112" className="btn btn-danger !py-2.5 !px-5">
                  <IconPhone width="16" height="16" /> Darurat 112
                </a>
                <a
                  href="https://healing119.id"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-quiet !py-2.5 !px-5"
                >
                  Healing119 · 119 ext. 8
                </a>
                <a href="tel:1500567" className="btn btn-quiet !py-2.5 !px-5">
                  Halo Kemenkes 1500-567
                </a>
              </div>
            </Reveal>

            <Reveal delay={140} className="glass p-7">
              <span className="inline-flex items-center gap-2 text-[0.75rem] font-semibold uppercase tracking-[0.18em] text-[color:var(--accent)]">
                <IconSpark width="16" height="16" /> Kenapa namanya Diriku
              </span>
              <p className="mt-3 text-sm leading-relaxed text-[color:var(--text-muted)]">
                Karena masalah utamanya bukan kurangnya rencana — melainkan semangat awal
                yang melemah. Nama ini mengingatkan bahwa perubahan bermula dari diri
                sendiri, dan dimulai dari langkah yang cukup kecil untuk tidak menakutkan.
              </p>
              <p className="display-italic mt-4 text-[1.05rem] text-[color:var(--text)]">
                “Bukan siapa orang lain bilang kamu harus jadi — tapi siapa kamu hari ini,
                langkah demi langkah.”
              </p>
            </Reveal>
          </div>
        </section>

        {/* ---------- FAQ ---------- */}
        <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-5 py-16">
          <MaskHeading
            className="display text-center text-[clamp(1.7rem,3.6vw,2.5rem)]"
            lines={["Pertanyaan yang sering muncul."]}
          />
          <div className="mt-9 space-y-3">
            {faqs.map((f, i) => (
              <Reveal key={f.q} delay={i * 70}>
                <details className="glass-quiet group px-5 py-4">
                  <summary className="cursor-pointer list-none text-[0.97rem] font-semibold marker:hidden">
                    <span className="flex items-center justify-between gap-4">
                      {f.q}
                      <span className="text-[color:var(--text-faint)] transition-transform duration-500 group-open:rotate-45">
                        +
                      </span>
                    </span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-[color:var(--text-muted)]">
                    {f.a}
                  </p>
                </details>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ---------- CTA AKHIR ---------- */}
        <section className="mx-auto max-w-6xl px-5 pb-20">
          <Reveal className="glass relative overflow-hidden p-9 text-center md:p-14">
            <div
              className="breathe pointer-events-none absolute left-1/2 top-0 h-52 w-52 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(233,162,59,0.28),transparent_70%)]"
              aria-hidden="true"
            />
            <LogoMark size={52} />
            <h2 className="display mx-auto mt-5 max-w-2xl text-[clamp(1.8rem,4vw,2.7rem)]">
              Hari ini cukup satu langkah kecil.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-[color:var(--text-muted)]">
              Buat akun, jawab asesmen, lalu tinjau laporan pengenalan diri dan simpan sebagai PDF.
              Gratis, tanpa kartu kredit, bisa dihapus kapan saja.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/daftar" className="btn btn-primary">
                Mulai sekarang
              </Link>
              <Link href="/bantuan" className="btn btn-ghost">
                Pusat bantuan
              </Link>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="border-t border-[color:var(--border)]">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Wordmark />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[color:var(--text-muted)]">
              Teman kecil untuk mengenal diri dan mengubah keinginan menjadi kebiasaan
              nyata. Bukan alat diagnosis atau terapi.
            </p>
          </div>
          <nav aria-label="Produk" className="text-sm">
            <h3 className="font-semibold">Produk</h3>
            <ul className="mt-3 space-y-2 text-[color:var(--text-muted)]">
              <li><a href="#fitur" className="link-draw">Fitur</a></li>
              <li><a href="#cara" className="link-draw">Cara kerja</a></li>
              <li><Link href="/daftar" className="link-draw">Mulai</Link></li>
              <li><Link href="/masuk" className="link-draw">Masuk</Link></li>
            </ul>
          </nav>
          <nav aria-label="Legal & bantuan" className="text-sm">
            <h3 className="font-semibold">Legal & bantuan</h3>
            <ul className="mt-3 space-y-2 text-[color:var(--text-muted)]">
              <li><Link href="/syarat" className="link-draw">Syarat penggunaan</Link></li>
              <li><Link href="/privasi" className="link-draw">Kebijakan privasi</Link></li>
              <li><Link href="/bantuan" className="link-draw">Pusat bantuan & darurat</Link></li>
            </ul>
          </nav>
        </div>
        <div className="border-t border-[color:var(--border)] px-5 py-5 text-center text-xs text-[color:var(--text-faint)]">
          © 2026 Diriku v{process.env.NEXT_PUBLIC_APP_VERSION ?? ""} · Dibuat untuk
          langkah kecil yang tidak menakutkan.
        </div>
      </footer>
    </>
  );
}
