import type { Metadata } from "next";
import Link from "next/link";
import { Wordmark } from "@/components/logo";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description:
    "Privasi di Diriku: data lokal-first terenkripsi di perangkat Anda, persetujuan eksplisit data sensitif, hak unduh dan hapus data, serta praktik keamanan PBKDF2 + AES-GCM.",
  alternates: { canonical: "/privasi" },
};

const sections = [
  {
    t: "1. Prinsip kami: data milikmu, di perangkatmu",
    b: [
      "Diriku bekerja local-first. Akun, jawaban asesmen, jurnal, mood, dan percakapan AI disimpan di penyimpanan lokal peramban Anda — bukan di server kami.",
      "Mode ini membuat aplikasi tetap jalan saat luring dan meminimalkan jumlah data yang bisa bocor karena tidak pernah dikirim ke mana pun.",
    ],
  },
  {
    t: "2. Kata sandi & enkripsi",
    b: [
      "Kata sandi disimpan sebagai hash PBKDF2-SHA256 (210.000 iterasi) dengan salt acak — tidak pernah sebagai teks asli.",
      "Jawaban asesmen, jurnal, dan percakapan AI dienkripsi AES-GCM 256-bit dengan kunci yang diturunkan dari kata sandi Anda. Tanpa kata sandi, isi penyimpanan tidak terbaca.",
      "Kunci sesi hanya hidup di tab yang sedang terbuka. Menutup tab mengunci aplikasi kembali.",
    ],
  },
  {
    t: "3. Persetujuan yang Anda berikan",
    b: [
      "Saat mendaftar Anda memberi persetujuan terpisah dan eksplisit untuk: (a) Syarat Penggunaan, (b) kebijakan ini, (c) pemrosesan data sensitif, dan (d) pemrosesan oleh AI internal.",
      "Persetujuan dapat dicabut kapan saja melalui Pengaturan → Kelola data, yang berarti penghapusan data terkait.",
    ],
  },
  {
    t: "4. Hak Anda",
    b: [
      "Unduh seluruh data Anda dalam format JSON/CSV kapan saja (Pengaturan → Unduh data).",
      "Hapus akun beserta seluruh data secara permanen dari perangkat ini (Pengaturan → Hapus akun).",
      "Kami tidak menjual, tidak membagikan, dan tidak menganalisis isi jurnal atau jawaban asesmen Anda.",
    ],
  },
  {
    t: "5. Cadangan awan (opsional)",
    b: [
      "Jika Anda mengaktifkan cadangan awan, salinan terenkripsi dikirim ke Supabase (basis data Anda sendiri) dan hanya dapat dibuka dengan kunci dari kata sandi Anda.",
      "Cadangan dapat dihentikan dan dihapus kapan saja; aplikasi tetap berfungsi penuh tanpanya.",
    ],
  },
  {
    t: "6. Notifikasi & analitik",
    b: [
      "Pengingat diproses di perangkat. Tanpa izin notifikasi peramban, pengingat tampil sebagai pengingat dalam aplikasi.",
      "Diriku tidak memasang analitik pihak ketiga yang membawa identitas atau isi konten Anda.",
    ],
  },
  {
    t: "7. Kontak",
    b: [
      "Untuk pertanyaan privasi, gunakan Pusat Bantuan. Kami memperlakukan semua laporan sebagai masalah serius.",
    ],
  },
];

export default function PrivasiPage() {
  return (
    <div className="mx-auto min-h-dvh max-w-3xl px-5 py-10">
      <Link href="/" aria-label="Beranda">
        <Wordmark />
      </Link>
      <article className="slide-up mt-8">
        <h1 className="display text-3xl">Kebijakan Privasi</h1>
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
          Ingin mengunduh atau menghapus data Anda? Buka{" "}
          <Link href="/pengaturan" className="link-draw font-semibold text-[color:var(--accent)]">
            Pengaturan
          </Link>{" "}
          setelah masuk, atau mulai dari{" "}
          <Link href="/masuk" className="link-draw font-semibold text-[color:var(--accent)]">
            halaman masuk
          </Link>
          .
        </div>
      </article>
    </div>
  );
}
