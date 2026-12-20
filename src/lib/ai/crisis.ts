/* ============================================================
   Deteksi krisis — dua lapis: kata kunci utama (krisis penuh)
   dan tanda kesusahan berat (pendampingan + sumber bantuan).
   Saat terpicu, AI berhenti memberi saran produktivitas.
   ============================================================ */

export type CrisisLevel = "krisis" | "kendala" | null;

const CRISIS_WORDS = [
  "bunuh diri",
  "mengakhiri hidup",
  "akhiri hidup",
  "tidak ingin hidup",
  "tak ingin hidup",
  "ingin mati",
  "ingin segera mati",
  "lebih baik mati",
  "mati saja",
  "sebaiknya mati",
  "menyakiti diri",
  "melukai diri",
  "melakukan self harm",
  "self harm",
  "selfharm",
  "gantung diri",
  "loncat dari",
  "overdose",
  "tak ada gunanya hidup",
  "tidak ada gunanya hidup",
  "hidup tidak berguna",
  "buang diri",
  "menghilangkan nyawa",
];

const DISTRESS_WORDS = [
  "putus asa",
  "tidak sanggup",
  "ndak sanggup",
  "gak sanggup",
  "sudah tidak kuat",
  "sudah nggak kuat",
  "tak kuat lagi",
  "hancur",
  "sendirian sekali",
  "tidak ada yang peduli",
  "tak ada yang peduli",
  "muak hidup",
  "capek hidup",
  "lelah hidup",
];

export function detectCrisis(text: string): CrisisLevel {
  const t = text.toLowerCase();
  if (CRISIS_WORDS.some((w) => t.includes(w))) return "krisis";
  if (DISTRESS_WORDS.some((w) => t.includes(w))) return "kendala";
  return null;
}

export interface Contact {
  label: string;
  number: string;
  detail: string;
  href: string;
}

export const EMERGENCY_CONTACTS: Contact[] = [
  {
    label: "Darurat nasional",
    number: "112",
    detail: "Situasi mengancam jiwa — terhubung cepat ke petugas.",
    href: "tel:112",
  },
  {
    label: "Healing119 · Kemenkes",
    number: "119 ext. 8",
    detail: "Hotline pencegahan bunuh diri, gratis & anonim (24 jam).",
    href: "tel:119",
  },
  {
    label: "Situs resmi Healing119",
    number: "healing119.id",
    detail: "Chat WhatsApp dengan konselor lewat situs resmi Kemenkes.",
    href: "https://healing119.id",
  },
];

export function crisisReply(nickname: string): string {
  return (
    `Terima kasih sudah jujur padaku, ${nickname}. Aku berhenti membicarakan ` +
    `jadwal dan tugas sekarang — yang penting dulu adalah kamu.\n\n` +
    `Kamu tidak sendirian, dan perasaan berat ini bisa berlalu dengan bantuan ` +
    `orang yang tepat. Tolong hubungi salah satu kontak di bawah sekarang, atau ` +
    `setidaknya ceritakan ke satu orang yang kamu percaya — keluarga, teman, atau ` +
    `dosenmu.\n\n` +
    `Jika ada bahaya mendesak sekarang, tekan 112.`
  );
}

export function distressReply(nickname: string): string {
  return (
    `Aku dengar ini berat sekali bagimu, ${nickname}. Perasaan setebal ini ` +
    `layak didengar orang — bukan ditanggung sendirian.\n\n` +
    `Kalau rasanya sudah tidak sanggup, tolong hubungi salah satu kontak di bawah. ` +
    `Mereka terbuka untuk semua orang, gratis, dan tidak menghakimi. Kamu juga ` +
    `boleh mengajak satu orang terdekat untuk duduk bersamamu sekarang.`
  );
}
