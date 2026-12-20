"use client";

import { useRef, useState } from "react";
import type { Question } from "@/lib/assessment/bank";
import type { AnswerValue } from "@/lib/types";

const DAYS = [
  { v: 0, l: "Min" },
  { v: 1, l: "Sen" },
  { v: 2, l: "Sel" },
  { v: 3, l: "Rab" },
  { v: 4, l: "Kam" },
  { v: 5, l: "Jum" },
  { v: 6, l: "Sab" },
];

function useShake() {
  const [shaking, setShaking] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);
  const shake = () => {
    setShaking(false);
    // restart animasi
    void ref.current?.offsetWidth;
    setShaking(true);
    setTimeout(() => setShaking(false), 400);
  };
  return { ref, shaking, shake };
}

export function QuestionField({
  q,
  value,
  onChange,
}: {
  q: Question;
  value: AnswerValue | undefined;
  onChange: (v: AnswerValue) => void;
}) {
  const { ref, shaking, shake } = useShake();

  /* ---------------- scale ---------------- */
  if (q.type === "scale") {
    const selected = typeof value === "number" ? value : null;
    return (
      <div ref={ref} className={shaking ? "shake" : ""}>
        <div className="flex gap-2.5 sm:gap-3">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              className="scale-btn h-14 flex-1 rounded-2xl border text-lg font-semibold sm:h-16"
              data-selected={selected === n}
              style={{
                borderColor:
                  selected === n ? "var(--accent)" : "var(--border)",
                background:
                  selected === n
                    ? "color-mix(in srgb, var(--accent) 16%, transparent)"
                    : "var(--surface)",
                color: selected === n ? "var(--accent)" : "var(--text-muted)",
              }}
              onClick={() => onChange(n)}
              aria-pressed={selected === n}
            >
              {n}
            </button>
          ))}
        </div>
        <div className="mt-2 flex justify-between text-[0.72rem] text-[color:var(--text-faint)]">
          <span>{q.scaleLabels?.[0]}</span>
          <span>{q.scaleLabels?.[1]}</span>
        </div>
      </div>
    );
  }

  /* ---------------- single ---------------- */
  if (q.type === "single") {
    const selected = typeof value === "string" ? value : "";
    return (
      <div className="space-y-2.5">
        {q.options?.map((opt) => {
          const isSel = selected === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              className="choice flex w-full items-center gap-3.5"
              data-selected={isSel}
              onClick={() => onChange(opt.value)}
              role="radio"
              aria-checked={isSel}
            >
              <span
                className="grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 transition-all duration-300"
                style={{
                  borderColor: isSel ? "var(--accent)" : "var(--border-strong)",
                }}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full transition-transform duration-300"
                  style={{
                    background: "var(--accent)",
                    transform: isSel ? "scale(1)" : "scale(0)",
                  }}
                />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[0.95rem] font-semibold">{opt.label}</span>
                {opt.sub && (
                  <span className="block text-[0.78rem] text-[color:var(--text-muted)]">
                    {opt.sub}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  /* ---------------- multi ---------------- */
  if (q.type === "multi") {
    const selected = Array.isArray(value) ? value.map(String) : [];
    const toggle = (v: string) => {
      if (selected.includes(v)) {
        onChange(selected.filter((x) => x !== v));
      } else if (q.max && selected.length >= q.max) {
        shake();
      } else {
        onChange([...selected, v]);
      }
    };
    return (
      <div ref={ref} className={`flex flex-wrap gap-2.5 ${shaking ? "shake" : ""}`}>
        {q.options?.map((opt) => {
          const isSel = selected.includes(opt.value);
          return (
            <button
              key={opt.value}
              type="button"
              className="choice !rounded-full !px-4 !py-2.5 text-sm"
              data-selected={isSel}
              onClick={() => toggle(opt.value)}
              aria-pressed={isSel}
            >
              <span className="flex items-center gap-2 font-medium">
                {isSel && (
                  <svg width="13" height="13" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                    <path
                      d="M2.5 6.2 5 8.7 9.5 3.8"
                      stroke="var(--accent)"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
                {opt.label}
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  /* ---------------- order (pilih berurutan) ---------------- */
  if (q.type === "order") {
    const selected = Array.isArray(value) ? value.map(String) : [];
    const toggle = (v: string) => {
      if (selected.includes(v)) {
        onChange(selected.filter((x) => x !== v));
      } else if (q.max && selected.length >= q.max) {
        shake();
      } else {
        onChange([...selected, v]);
      }
    };
    return (
      <div ref={ref}>
        <div className={`flex flex-wrap gap-2.5 ${shaking ? "shake" : ""}`}>
          {q.options?.map((opt) => {
            const idx = selected.indexOf(opt.value);
            const isSel = idx >= 0;
            return (
              <button
                key={opt.value}
                type="button"
                className="choice !rounded-full !px-4 !py-2.5 text-sm"
                data-selected={isSel}
                onClick={() => toggle(opt.value)}
                aria-pressed={isSel}
              >
                <span className="flex items-center gap-2 font-medium">
                  {isSel && (
                    <span
                      className="grid h-5 w-5 place-items-center rounded-full text-[0.7rem] font-bold pop"
                      style={{ background: "var(--accent)", color: "var(--accent-ink)" }}
                    >
                      {idx + 1}
                    </span>
                  )}
                  {opt.label}
                </span>
              </button>
            );
          })}
        </div>
        {q.max && (
          <p className="mt-3 text-[0.78rem] text-[color:var(--text-faint)]">
            {selected.length}/{q.max} dipilih — urutan angka = prioritas kamu.
          </p>
        )}
      </div>
    );
  }

  /* ---------------- days ---------------- */
  if (q.type === "days") {
    const selected = Array.isArray(value) ? value.map(Number) : [];
    const toggle = (v: number) => {
      onChange(
        selected.includes(v) ? selected.filter((x) => x !== v) : [...selected, v]
      );
    };
    return (
      <div className="grid grid-cols-7 gap-2">
        {DAYS.map((d) => {
          const isSel = selected.includes(d.v);
          return (
            <button
              key={d.v}
              type="button"
              className="scale-btn rounded-xl border py-3 text-[0.8rem] font-semibold"
              data-selected={isSel}
              style={{
                borderColor: isSel ? "var(--accent)" : "var(--border)",
                background: isSel
                  ? "color-mix(in srgb, var(--accent) 16%, transparent)"
                  : "var(--surface)",
                color: isSel ? "var(--accent)" : "var(--text-muted)",
              }}
              onClick={() => toggle(d.v)}
              aria-pressed={isSel}
            >
              {d.l}
            </button>
          );
        })}
      </div>
    );
  }

  /* ---------------- time ---------------- */
  if (q.type === "time") {
    return (
      <input
        type="time"
        className="field max-w-[220px]"
        value={typeof value === "string" ? value : ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={q.placeholder}
      />
    );
  }

  /* ---------------- text ---------------- */
  const textValue = typeof value === "string" ? value : "";
  const tooShort =
    !!q.required && textValue.trim().length < (q.minChars ?? 1);
  return (
    <div>
      <textarea
        className="field min-h-[130px] resize-y leading-relaxed"
        value={textValue}
        onChange={(e) => onChange(e.target.value)}
        placeholder={q.placeholder}
        rows={4}
        maxLength={1200}
      />
      <div className="mt-1.5 flex justify-between text-[0.74rem]">
        <span
          style={{
            color: tooShort ? "var(--danger)" : "var(--text-faint)",
            opacity: tooShort ? 1 : 0,
            transition: "opacity .3s",
          }}
        >
          Minimal {q.minChars ?? 1} karakter
        </span>
        <span className="text-[color:var(--text-faint)]">{textValue.length}/1200</span>
      </div>
    </div>
  );
}
