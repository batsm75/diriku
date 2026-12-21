"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { BANK, BANK_VERSION, stepAnswered, TOTAL_MINUTES } from "@/lib/assessment/bank";
import { scoreAssessment } from "@/lib/assessment/score";
import type { AnswerValue, Assessment } from "@/lib/types";
import { useApp } from "@/lib/store";
import { QuestionField } from "@/components/onboarding/field";
import { LogoMark } from "@/components/logo";

export default function OnboardingPage() {
  const router = useRouter();
  const { state, patch } = useApp();

  const initial = useMemo(() => {
    const a = state.assessment;
    if (a && a.bankVersion === BANK_VERSION) return a;
    return null;
  }, [state.assessment]);

  const [stepIdx, setStepIdx] = useState(initial?.step ?? 0);
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>(
    initial?.answers ?? {}
  );
  const [showSkipHint, setShowSkipHint] = useState(false);

  const step = BANK[Math.min(stepIdx, BANK.length - 1)];
  const isLast = stepIdx === BANK.length - 1;
  const answered = stepAnswered(step, answers);
  const progress = (stepIdx / BANK.length) * 100;

  /* simpan progres terus-menerus (FR-06: jeda & lanjut) */
  useEffect(() => {
    const t = setTimeout(() => {
      patch((s) => {
        const prev: Assessment = s.assessment ?? {
          bankVersion: BANK_VERSION,
          startedAt: Date.now(),
          step: 0,
          answers: {},
          scaleUniform: true,
        };
        s.assessment = {
          ...prev,
          bankVersion: BANK_VERSION,
          step: stepIdx,
          answers,
        };
      });
    }, 150);
    return () => clearTimeout(t);
  }, [stepIdx, answers, patch]);

  function setAnswer(id: string, v: AnswerValue) {
    setAnswers((prev) => ({ ...prev, [id]: v }));
  }

  function next() {
    if (!answered) {
      setShowSkipHint(true);
      return;
    }
    setShowSkipHint(false);
    if (isLast) {
      finish();
      return;
    }
    setStepIdx((i) => Math.min(i + 1, BANK.length - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function back() {
    setShowSkipHint(false);
    if (stepIdx === 0) {
      if (window.confirm("Progresmu tersimpan. Keluar dari asesmen sekarang?")) {
        router.push("/beranda");
      }
      return;
    }
    setStepIdx((i) => Math.max(0, i - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function skip() {
    if (step.required) return;
    setShowSkipHint(false);
    if (isLast) {
      finish();
      return;
    }
    setStepIdx((i) => Math.min(i + 1, BANK.length - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function finish() {
    const result = scoreAssessment(answers);
    patch((s) => {
      const prev = s.assessment ?? {
        bankVersion: BANK_VERSION,
        startedAt: Date.now(),
        step: 0,
        answers: {},
        scaleUniform: true,
      };
      // simpan hasil lama agar perkembangan bisa dibandingkan
      if (prev.result) {
        s.pastResults = [
          ...(s.pastResults ?? []),
          { at: prev.completedAt ?? Date.now(), result: prev.result },
        ];
      }
      s.assessment = {
        ...prev,
        bankVersion: BANK_VERSION,
        answers,
        step: BANK.length,
        completedAt: Date.now(),
        result,
      };
      s.why = typeof answers.why === "string" ? answers.why : s.why;
      s.profile.changeAreas = Array.isArray(answers.change_areas)
        ? answers.change_areas.map(String)
        : s.profile.changeAreas;
      s.profile.onboardingDone = true;
      s.activityDates = Array.from(
        new Set([...s.activityDates, new Date().toISOString().slice(0, 10)])
      );
    });
    router.push("/hasil");
  }

  return (
    <div className="mx-auto max-w-2xl pb-10">
      {/* ---- kepala: logo, progres, langkah ---- */}
      <div className="mb-4 rounded-xl border border-[color:var(--border)] p-3 text-xs leading-relaxed text-[color:var(--text-muted)]">Asesmen reflektif Diriku: bukan tes psikologi baku/tervalidasi atau diagnosis. Hasil minat dan kepribadian hanya bahan refleksi dan harus ditinjau psikolog untuk penggunaan profesional.</div>
      <div className="sticky top-0 z-30 -mx-4 bg-[color-mix(in_srgb,var(--bg)_86%,transparent)] px-4 pb-4 pt-3 backdrop-blur-xl sm:-mx-6 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            onClick={back}
            aria-label="Kembali"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[color:var(--border)] text-[color:var(--text-muted)] transition-transform hover:-translate-x-0.5"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M10 3.5 5.5 8l4.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between text-[0.72rem] font-medium text-[color:var(--text-faint)]">
              <span>
                Langkah {stepIdx + 1} dari {BANK.length}
              </span>
              <span>± {TOTAL_MINUTES} menit total · boleh dijeda</span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[color:var(--surface-strong)]">
              <div
                className="h-full rounded-full transition-[width] duration-700"
                style={{
                  width: `${progress}%`,
                  background: "linear-gradient(90deg, var(--accent), var(--amber))",
                  transitionTimingFunction: "var(--ease-expo)",
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* ---- isi langkah ---- */}
      <div key={step.id} className="slide-up mt-5">
        <div className="flex items-start gap-3.5">
          <span className="mt-1 shrink-0">
            <LogoMark size={38} />
          </span>
          <div>
            <h1 className="display text-2xl sm:text-3xl">{step.title}</h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[color:var(--text-muted)]">
              {step.subtitle}
            </p>
          </div>
        </div>

        {!step.required && stepIdx > 0 && (
          <p className="mt-4 rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] px-4 py-2.5 text-[0.8rem] text-[color:var(--text-faint)]">
            Sesi ini boleh dilewati — tapi makin lengkap jawabanmu, makin personal
            jadwalnya.
          </p>
        )}

        <div className="mt-7 space-y-8">
          {step.questions.map((q) => (
            <div key={q.id} className="slide-up">
              <label className="block text-[1.02rem] font-semibold leading-snug">
                {q.title}
                {q.required && (
                  <span className="ml-1.5 align-middle text-[0.8rem] text-[color:var(--amber)]">
                    wajib
                  </span>
                )}
              </label>
              {q.hint && (
                <p className="mt-1 text-[0.83rem] leading-relaxed text-[color:var(--text-muted)]">
                  {q.hint}
                </p>
              )}
              <div className="mt-3.5">
                <QuestionField
                  q={q}
                  value={answers[q.id]}
                  onChange={(v) => setAnswer(q.id, v)}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ---- navigasi ---- */}
      <div className="sticky bottom-0 z-30 -mx-4 mt-10 bg-[color-mix(in_srgb,var(--bg)_88%,transparent)] px-4 pb-5 pt-4 backdrop-blur-xl sm:-mx-6 sm:px-6">
        {showSkipHint && !answered && (
          <p className="slide-up mb-3 text-center text-[0.82rem] text-[color:var(--amber)]">
            Jawab dulu yang bertanda wajib ya — sisanya boleh dilewati.
          </p>
        )}
        <div className="flex gap-3">
          <button onClick={back} className="btn btn-ghost flex-1 !py-3">
            {stepIdx === 0 ? "Keluar" : "Kembali"}
          </button>
          {!step.required && !isLast && (
            <button onClick={skip} className="btn btn-quiet flex-1 !py-3">
              Lewati sesi ini
            </button>
          )}
          <button
            onClick={next}
            className="btn btn-primary flex-[1.4] !py-3"
            disabled={!answered}
            style={{ opacity: answered ? 1 : 0.55 }}
          >
            {isLast ? "Lihat hasilku" : "Lanjut"}
          </button>
        </div>
      </div>

      <p className="mt-6 text-center text-[0.74rem] leading-relaxed text-[color:var(--text-faint)]">
        Butir asesmen disusun sebagai inspirasi kerangka ilmiah (Big Five, RIASEC,
        kekuatan karakter) — bukan tes psikologi baku, bukan diagnosis.
      </p>
    </div>
  );
}
