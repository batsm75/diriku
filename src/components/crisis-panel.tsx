"use client";

import { EMERGENCY_CONTACTS } from "@/lib/ai/crisis";

/**
 * Panel mode krisis — tampil saat deteksi krisis terpicu.
 * Menghentikan saran produktivitas, menampilkan kontak bantuan,
 * dan mendorong penghubungan orang tepercaya.
 */
export function CrisisPanel({
  onDismiss,
  compact = false,
}: {
  onDismiss?: () => void;
  compact?: boolean;
}) {
  return (
    <div
      role="alert"
      className="crisis-pulse slide-up rounded-3xl border border-[color:color-mix(in_srgb,var(--danger)_50%,transparent)] p-5"
      style={{ background: "var(--danger-soft)" }}
    >
      <p className="flex items-center gap-2 font-bold text-[color:var(--danger)]">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 4 3.5 19h17L12 4Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path d="M12 10v4M12 16.5v.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        Mode krisis aktif
      </p>
      <p className="mt-2.5 text-sm leading-relaxed text-[color:var(--text)]">
        {compact
          ? "Teks yang kamu tulis menandai kesusahan berat. Diriku berhenti memberi saran produktivitas — yang penting sekarang adalah kamu aman."
          : "Kamu tidak sendirian, dan perasaan ini bisa berlalu. Tolong hubungi salah satu kontak di bawah sekarang, atau setidaknya ceritakan ke satu orang yang kamu percaya. Jika ada bahaya mendesak, tekan 112."}
      </p>

      <div className="mt-4 space-y-2.5">
        {EMERGENCY_CONTACTS.map((c) => (
          <a
            key={c.number}
            href={c.href}
            target={c.href.startsWith("http") ? "_blank" : undefined}
            rel="noopener noreferrer"
            className="flex items-center gap-3.5 rounded-2xl border border-[color:color-mix(in_srgb,var(--danger)_35%,transparent)] bg-[color-mix(in_srgb,var(--bg)_70%,transparent)] px-4 py-3.5 transition-transform hover:-translate-y-0.5"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold text-[color:var(--text)]">{c.label}</span>
              <span className="block text-[0.78rem] text-[color:var(--text-muted)]">{c.detail}</span>
            </span>
            <span className="display shrink-0 text-base text-[color:var(--danger)]">{c.number}</span>
          </a>
        ))}
      </div>

      <p className="mt-4 text-[0.8rem] leading-relaxed text-[color:var(--text-muted)]">
        Ceritalah ke satu orang terpercaya hari ini — keluarga, teman, atau dosenmu. Meminta
        bantuan adalah keberanian, bukan kelemahan.
      </p>

      {onDismiss && (
        <button onClick={onDismiss} className="btn btn-ghost mt-4 !py-2.5 text-sm">
          Aku sudah merasa lebih aman
        </button>
      )}
    </div>
  );
}
