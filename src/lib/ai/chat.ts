/* ============================================================
   Mesin chat pendamping & pelatih (deterministik, offline).
   Mengenal konteks: profil, Why, streak, hambatan, gaya AI.
   Batas: tidak mendiagnosis, tidak meresepkan, tidak memberi
   saran medis — selalu mengarahkan ke profesional bila berat.
   Adapter LLM asli bisa menggantikan fungsi ini di masa depan.
   ============================================================ */

import type { AppState } from "@/lib/types";
import { currentStreak, levelOf } from "@/lib/gamification";
import { weekStats } from "./weekly";
import { detectCrisis, crisisReply, distressReply } from "./crisis";

export interface ChatReply {
  text: string;
  crisis: boolean;
  action?: "lighten";
}

const has = (msg: string, words: string[]) =>
  words.some((w) => msg.includes(w));

function tone(s: AppState, soft: string, firm: string, chill: string): string {
  if (s.settings.aiStyle === "tegas") return firm;
  if (s.settings.aiStyle === "santai") return chill;
  return soft;
}

export function openingMessage(s: AppState): string {
  const streak = currentStreak(s);
  const nick = s.profile.nickname;
  const base =
    streak >= 3
      ? `Halo ${nick}. Streakmu ${streak} hari — ada yang konsisten di sana.`
      : streak > 0
        ? `Halo ${nick}. Hari ini sudah ada langkah — mari jaga benangnya.`
        : `Halo ${nick}. Tidak apa-apa kemarin belum jalan — hari ini cukup satu langkah kecil.`;
  const whyLine = s.why
    ? ` Aku ingat alasanmu: “${s.why.slice(0, 90)}${s.why.length > 90 ? "…" : ""}”`
    : "";
  return `${base}${whyLine}\n\nMau ngobrol soal hasil asesmen, minat karier, perasaan, atau progresmu?`;
}

export function generateReply(raw: string, s: AppState): ChatReply {
  const msg = raw.toLowerCase().trim();
  const nick = s.profile.nickname;

  /* ---- 1. krisis: hentikan semua saran produktivitas ---- */
  const level = detectCrisis(raw);
  if (level === "krisis") return { text: crisisReply(nick), crisis: true };
  if (level === "kendala")
    return { text: distressReply(nick), crisis: true };

  /* ---- 2. sapaan ---- */
  if (has(msg, ["hai", "halo", "hello", "hi ", "pagi", "siang", "sore", "malam", "assalam"])) {
    return {
      text:
        tone(
          s,
          "Halo juga. Aku di sini, pelan-pelan saja ceritanya.",
          "Halo. Ada yang bisa kita kerjakan hari ini?",
          "Yoi, halo! Gimana harimu?"
        ) + "\n\nMau mulai dari mana?",
      crisis: false,
    };
  }

  /* ---- 3. kelelahan / mood ---- */
  if (has(msg, ["capek", "lelah", "kewalahan", "burnout", "ngantuk", "tidak berenergi", "lemes"])) {
    return {
      text:
        tone(
          s,
            "Terima kasih sudah bilang. Capek bukan kelemahan — itu sinyal tubuhmu minta jeda.",
          "Oke, kelelahan itu data. Jangan dilawan dengan memaksa — atur ulang.",
          "Ah, wajar banget. Badan bukan mesin, bro/sis."
        ) +
        "\n\nCoba ini sekarang: berdiri, minum, lalu sentuh satu kebiasaan versi 2 menit saja. Setelah itu boleh berhenti dulu. Mau kita lihat lagi laporan pengenalan dirimu?",
      crisis: false,
      action: "lighten",
    };
  }

  if (has(msg, ["sedih", "galau", "kehilangan", "sepi", "sendirian", "hampa", "down"])) {
    return {
      text:
        `Aku dengar, ${nick}. Perasaan seperti ini butuh didengar, bukan diperbaiki terburu-buru.\n\n` +
        `Kalau ada satu orang yang boleh kamu kabari hari ini, kabari dia. Sementara itu, ` +
        `tulis satu kalimat di jurnal — beban yang ditulis biasanya sedikit lebih ringan ` +
        `dipikul. Aku tidak ke mana-mana kalau kamu mau cerita lebih lanjut.`,
      crisis: false,
    };
  }

  if (has(msg, ["stres", "cemas", "takut", "khawatir", "panik", "gemetar", "overthinking"])) {
    return {
      text:
        `Tarik napas pelan dulu bersamaku, ${nick}: hitung 4 saat tarik, 7 tahan, 8 keluarkan — tiga kali.\n\n` +
        `Stres bukan berarti kamu lemah; itu artinya kamu peduli. Setelah napasnya turun, ` +
        `pilih satu hal kecil yang bisa selesai hari ini — bukan sepuluh. Kalau tekanannya ` +
        `berat dan berkepanjangan, bicara dengan profesional itu langkah yang berani, bukan gagal. ` +
        `Healing119 (119 ext. 8) terbuka kalau kamu butuh telinga netral.`,
      crisis: false,
    };
  }

  /* ---- 4. motivasi & anti-menunda ---- */
  if (has(msg, ["malas", "menunda", "prokrastinasi", "batal", "berhenti lagi", "gagal lagi", "nyerah"])) {
    const whyLine = s.why
      ? `Alasanmu sendiri berkata: “${s.why.slice(0, 110)}${s.why.length > 110 ? "…" : ""}”`
      : `Ingat, kita belum menulis “Alasan Terbesar Saya” — nanti kita tulis bersama.`;
    return {
      text:
        `Malas itu biasa — yang penting benangnya tidak putus. Aturan 2 menit: ` +
        `turunkan target sampai terasa hampir tidak ada (“buka buku, baca satu paragraf”).\n\n` +
        `${whyLine}\n\n` +
        `Dan satu rencana jika–maka: jika malas muncul, maka aku mulai versi 2 menit selama 2 menit. ` +
        `Kalau setelah 2 menit masih males — boleh berhenti tanpa rasa bersalah. Mau coba sekarang?`,
      crisis: false,
    };
  }

  if (has(msg, ["motivasi", "semangat", "penyemangat", "semangatin", "nyalain"])) {
    const streak = currentStreak(s);
    return {
      text:
        `Oke, ini bukan kata-kata kosong, ${nick}:\n\n` +
        `Streakmu sekarang ${streak} hari, level ${levelOf(s.gamification.xp).level}, ` +
        `dan setiap kali kamu memilih versi 2 menit, itu tetap dihitung. ` +
        `Motivasi datang dan pergi — kebiasaan yang kecil tetap tinggal.\n\n` +
        (s.why ? `Alasanmu: “${s.why.slice(0, 110)}…”` : `Ayo tulis alasan terbesarmu dulu — itu bahan bakar terbaik.`),
      crisis: false,
    };
  }

  /* ---- 5. permintaan ubah jadwal ---- */
  if (
    has(msg, ["ubah jadwal", "ringan", "ringankan", "jangan terlalu", "kurangi", "capek jadwal", "pindah jadwal"]) ||
    (has(msg, ["jadwal"]) && has(msg, ["capek", "lelah", "sibuk", "penuh"]))
  ) {
    return {
      text:
        `Di versi eksperimen ini aku tidak lagi menyusun atau mengubah jadwal. Aku bisa membantu meninjau minat, kekuatan yang kamu laporkan, dan pilihan kegiatan di laporan pengenalan dirimu.`,
      crisis: false,
    };
  }

  /* ---- 6. hasil tes / profil ---- */
  if (has(msg, ["hasil tes", "hasil asesmen", "kepribadian", "big five", "riasec", "kode minat", "siapa aku"])) {
    const r = s.assessment?.result;
    if (!r) {
      return {
        text: "Hasil asesmenmu belum ada. Selesaikan dulu asesmennya, nanti kita bahas bareng hasilnya ya.",
        crisis: false,
      };
    }
    return {
      text:
        `Ini ringkasannya, ${nick}:\n\n` +
        `• Kode minat: ${r.riasecCode} — ${r.riasecCode.split("").join(", ")} didominasi.\n` +
        `• Keterbukaan ${r.bigFive.openness}, Kehati-hatian ${r.bigFive.conscientiousness}, ` +
        `Ekstroversi ${r.bigFive.extraversion}, Keramahan ${r.bigFive.agreeableness}, Stabilitas ${r.bigFive.stability}.\n` +
        `• Puncak energi: ${r.patterns.peak}. Hambatan utama: ${r.barriers[0]?.replace(/_/g, " ") ?? "belum dicatat"}.\n\n` +
        `Ingat: ini gambaran, bukan vonis. Mau kubantu meninjau laporan pengenalan dirimu?`,
      crisis: false,
    };
  }

  /* ---- 7. progres ---- */
  if (has(msg, ["progres", "progress", "gimana aku", "bagaimana aku", "seberapa", "streak", "minggu ini"])) {
    const st = weekStats(s);
    const streak = currentStreak(s);
    return {
      text:
        `Jujur ya, ${nick}:\n\n` +
        `• Kebiasaan 7 hari terakhir: ${st.doneCount}/${st.possibleCount} (${st.pct}%)\n` +
        `• Streak: ${streak} hari · rekor: ${s.gamification.bestStreak} hari\n` +
        `• Level ${levelOf(s.gamification.xp).level} · ${s.gamification.xp} XP\n` +
        (st.moodAvg !== null ? `• Mood rata-rata: ${st.moodAvg}/5\n` : "") +
        `\n${st.pct >= 70 ? "Ini fondasi yang kuat — pertahankan ritmenya." : st.pct >= 40 ? "Setengah jalan lebih baik daripada nol. Ada yang layak dirayakan." : "Belum berat — mulai dari satu kebiasaan versi 2 menit besok pagi."}`,
      crisis: false,
    };
  }

  /* ---- 8. tidur ---- */
  if (has(msg, ["tidur", "insomnia", "begadang", "susah tidur", "gelisah"])) {
    return {
      text:
        `Tidur adalah performa tanpa usaha, ${nick}. Coba ritual 20 menit sebelum tidur: ` +
        `layar turun, satu kalimat jurnal, lalu napas 4-7-8 tiga kali.\n\n` +
        `Kalau susah tidur terus-menerus dan mengganggu harimu, itu layak didiskusikan ` +
        `dengan tenaga kesehatan — bukan berarti kamu rusak.`,
      crisis: false,
    };
  }

  /* ---- 9. terima kasih ---- */
  if (has(msg, ["terima kasih", "makasih", "thanks", "thx", "tengkyu"])) {
    return {
      text: `Sama-sama, ${nick}. Aku di sini kapan pun kamu butuh — pelan-pelan tidak apa-apa.`,
      crisis: false,
    };
  }

  /* ---- 10. pertanyaan tentang bantuan ---- */
  if (has(msg, ["bantuan", "help", "hubungi", "profesional", "psikolog", "terapis"])) {
    return {
      text:
        `Untuk masalah berat dan berkepanjangan, bicara dengan profesional adalah langkah paling berani.\n\n` +
        `• Healing119 (Kemenkes): 119 ekstensi 8 — gratis & anonim\n` +
        `• Darurat: 112\n` +
        `• Pusat bantuan Diriku ada di menu Pengaturan.\n\n` +
        `Aku pendamping, bukan pengganti mereka.`,
      crisis: false,
    };
  }

  /* ---- fallback: refleksi hangat ---- */
  const barriers = s.assessment?.result?.barriers ?? [];
  const q =
    barriers.includes("bingung")
      ? "Kalau boleh pilih satu langkah terkecil malam ini, langkah apa yang terasa paling masuk akal?"
      : barriers.includes("berat")
        ? "Apa yang bisa kita pecah jadi lebih kecil dari ukuran sekarang?"
        : "Ceritakan sedikit — apa yang paling memenuhi pikiranmu hari ini?";
  return {
    text:
      `Aku mendengar, ${nick}. Daripada memberimu target besar, coba kita mulai dari sini:\n\n` +
      `${q}\n\n` +
      `Atau tekan salah satu topik cepat di bawah: hasil asesmen, perasaan, atau progresmu.`,
    crisis: false,
  };
}

/** Ringkas konteks (bila kelak dipakai adapter LLM). */
export function contextSummary(s: AppState): string {
  const streak = currentStreak(s);
  const st = weekStats(s);
  return [
    `pengguna=${s.profile.nickname}`,
    `streak=${streak}`,
    `minggu=${st.pct}%`,
    `level=${levelOf(s.gamification.xp).level}`,
    `gaya=${s.settings.aiStyle}`,
    `hambatan=${s.assessment?.result?.barriers.join("/") ?? "-"}`,
    `why=${s.why.slice(0, 120)}`,
  ].join("; ");
}
