"use client";

/**
 * EKSPERIMEN ex-v0.11.1 — "Mode Napas" (latihan napas 4-7-8).
 * Fitur percobaan: self-contained, tidak menyentuh jalur inti.
 * Jika bermasalah: rollback ke tag stabil v0.11.0.
 */

import { useEffect, useRef, useState } from "react";

type Phase = "tarik" | "tahan" | "keluarkan" | "selesai";

const PHASE_MS: Record<Exclude<Phase, "selesai">, number> = {
  tarik: 4000,
  tahan: 7000,
  keluarkan: 8000,
};

const PHASE_LABEL: Record<Phase, string> = {
  tarik: "Tarik napas…",
  tahan: "Tahan…",
  keluarkan: "Keluarkan pelan-pelan…",
  selesai: "Selesai. Tubuhmu sedikit lebih tenang.",
};

const NEXT: Record<Exclude<Phase, "selesai">, Phase> = {
  tarik: "tahan",
  tahan: "keluarkan",
  keluarkan: "tarik",
};

export function BreathingButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex shrink-0 items-center gap-1.5 rounded-full border border-[color:var(--border)] bg-[color:var(--surface)] px-3 py-1.5 text-[0.74rem] font-semibold text-[color:var(--text-muted)] transition-all hover:-translate-y-0.5 hover:text-[color:var(--text)]"
        title="Latihan napas 4-7-8 (eksperimen)"
      >
        <span
          className="inline-block h-1.5 w-1.5 rounded-full bg-[color:var(--accent)]"
          style={{ animation: "breathe 4s ease-in-out infinite" }}
        />
        Napas
      </button>
      {open && <BreathingOverlay onClose={() => setOpen(false)} />}
    </>
  );
}

function BreathingOverlay({ onClose }: { onClose: () => void }) {
  const [phase, setPhase] = useState<Phase>("tarik");
  const [scale, setScale] = useState(0.55);
  const [cycles, setCycles] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const phaseRef = useRef<Phase>("tarik");
  const cyclesRef = useRef(0);

  useEffect(() => {
    let cancelled = false;

    const run = (p: Phase) => {
      if (cancelled) return;
      phaseRef.current = p;
      setPhase(p);
      if (p === "selesai") {
        setScale(0.55);
        return;
      }
      const dur = PHASE_MS[p];
      setScale(p === "tarik" ? 1 : p === "keluarkan" ? 0.55 : 1);
      timerRef.current = setTimeout(() => {
        if (cancelled) return;
        if (p === "keluarkan") {
          cyclesRef.current += 1;
          setCycles(cyclesRef.current);
          if (cyclesRef.current >= 3) {
            run("selesai");
            return;
          }
        }
        run(NEXT[p]);
      }, dur);
    };

    run("tarik");
    return () => {
      cancelled = true;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const dur =
    phase === "tarik" ? "4s" : phase === "tahan" ? "0.4s" : phase === "keluarkan" ? "8s" : "1s";

  return (
    <div
      className="backdrop-in fixed inset-0 z-50 grid place-items-center px-5"
      style={{ background: "color-mix(in srgb, var(--bg) 82%, transparent)", backdropFilter: "blur(10px)" }}
      role="dialog"
      aria-modal="true"
      aria-label="Mode napas"
    >
      <div className="sheet-in glass w-full max-w-sm px-6 py-9 text-center">
        <p className="text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-[color:var(--text-faint)]">
          Eksperimen · napas 4-7-8
        </p>

        <div className="relative mx-auto mt-7 grid h-56 w-56 place-items-center">
          <span
            className="absolute inset-0 rounded-full border border-[color:var(--accent)] opacity-40"
            style={{ transform: `scale(${0.7 + scale * 0.3})`, transition: `transform ${dur} var(--ease-in-out-soft)` }}
            aria-hidden="true"
          />
          <span
            className="rounded-full"
            style={{
              width: 190,
              height: 190,
              background:
                "radial-gradient(circle at 38% 32%, rgba(185,220,201,0.85), rgba(46,110,87,0.55) 62%, rgba(46,110,87,0.2))",
              transform: `scale(${scale})`,
              transition: `transform ${dur} var(--ease-in-out-soft)`,
              boxShadow: "0 0 60px -10px color-mix(in srgb, var(--accent) 45%, transparent)",
            }}
            aria-hidden="true"
          />
          <span className="display absolute text-sm font-semibold tracking-wide text-[color:var(--bg)]">
            {phase === "selesai" ? "✓" : `${cycles}/3`}
          </span>
        </div>

        <p
          key={phase}
          className="display slide-up mt-7 min-h-[2rem] text-lg text-[color:var(--text)]"
          aria-live="polite"
        >
          {PHASE_LABEL[phase]}
        </p>
        <p className="mt-1.5 text-[0.8rem] text-[color:var(--text-muted)]">
          {phase === "selesai"
            ? "Kembali kapan saja — dua menit pun cukup untuk pulih."
            : "Ikuti lingkaran. Tidak perlu dipaksakan."}
        </p>

        <div className="mt-6 flex justify-center gap-3">
          {phase === "selesai" ? (
            <button onClick={onClose} className="btn btn-primary !py-2.5">
              Selesai
            </button>
          ) : (
            <button onClick={onClose} className="btn btn-ghost !py-2.5">
              Tutup
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
