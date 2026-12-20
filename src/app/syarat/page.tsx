import type { Metadata } from "next";
import Link from "next/link";
import { Wordmark } from "@/components/logo";

export const metadata: Metadata = {
  title: "Syarat Penggunaan",
  description:
    "Syarat penggunaan Diriku: batas usia 18+, batasan sebagai bukan alat diagnosis atau terapi, aturan penggunaan yang wajar, dan konsekuensi pelanggaran.",
  alternates: { canonical: "/syarat" },
};

const sections = [
  {
    t: "1. Siapa yang boleh memakai Diriku",
    b: [
      "Diriku hanya untuk usia 18 tahun ke atas. Usia diverifikasi saat pendaftaran melalui tanggal lahir.",
      "Anda bertanggung jawab menjaga kerahasiaan kata sandi dan perangkat Anda sendiri.",
    ],
  },
  {
    t: "2. Bukan diagnosis, bukan terapi, bukan layanan darurat",
    b: [
      "Hasil asesmen adalah gambaran diri, bukan vonis, diagnosis, atau rekomendasi klinis. Kerangka Big Five dan RIASEC dipakai sebagai inspirasi, bukan tes psikologi baku.",
      "Diriku bukan pengganti psikolog, psikiater, konselor, atau terapi. Untuk masalah berat dan berkepanjangan, temui tenaga profesional.",
      "Diriku bukan layanan darurat. Jika Anda atau orang di sekitar berada dalam bahaya, hubungi 112 (darurat) atau 119 ekstensi 8 (Healing119, Kemenkes).",
    ],
  },
  {
    t: "3. Perilaku yang tidak diizinkan",
    b: [
      "Menyalahgunakan fitur untuk menyakiti diri sendiri atau orang lain, atau menyebarkan konten berbahaya.",
      "Mencoba membongkar, meniru ulang, atau mengeksploitasi bagian teknis aplikasi.",
      "Memakai akun orang lain atau memberi informasi pendaftaran yang sengaja palsu.",
    ],
  },
  {
    t: "4. Data dan akun Anda",
    b: [
      "Data disimpan lokal di perangkat Anda dan dienkripsi dengan kunci yang berasal dari kata sandi Anda. Lihat Kebijakan Privasi.",
      "Anda dapat menghapus akun beserta seluruh data kapan saja melalui Pengaturan. Penghapusan bersifat permanen pada perangkat terkait.",
    ],
  },
  {
    t: "5. Perubahan syarat",
    b: [
      "Kami dapat memperbarui syarat ini seiring produk berkembang. Versi terbaru selalu tersedia di halaman ini.",
    ],
  },
];

export default function SyaratPage() {
  return (
    <div className="mx-auto min-h-dvh max-w-3xl px-5 py-10">
      <Link href="/" aria-label="Beranda">
        <Wordmark />
      </Link>
      <article className="slide-up mt-8">
        <h1 className="display text-3xl">Syarat Penggunaan</h1>
        <p className="mt-2 text-sm text-[color:var(--text-faint)]">
          Terakhir diperbarui: 20 Desember 2026
        </p>
        <div className="mt-8 space-y-7">
          {sections.map((s) => (
            <section key={s.t}>
              <h2 className="display text-xl">{s.t}</h2>
              <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[color:var(--text-muted)]">
                {s.b.map((item, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[color:var(--accent)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <div className="glass-quiet mt-10 p-5 text-sm text-[color:var(--text-muted)]">
          Pertanyaan tentang syarat ini? Hubungi kami lewat Pusat Bantuan.{" "}
          <Link href="/bantuan" className="link-draw font-semibold text-[color:var(--accent)]">
            Buka Pusat Bantuan
          </Link>
        </div>
      </article>
    </div>
  );
}
