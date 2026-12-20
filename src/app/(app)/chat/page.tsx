"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useApp } from "@/lib/store";
import { generateReply, openingMessage } from "@/lib/ai/chat";
import { lightenSchedule } from "@/lib/ai/schedule";
import { currentStreak } from "@/lib/gamification";
import type { ChatMessage } from "@/lib/types";
import { randomId } from "@/lib/crypto";
import { CrisisPanel } from "@/components/crisis-panel";

const QUICK = [
  "Aku capek, ringankan jadwal",
  "Motivasi dong",
  "Gimana progresku?",
  "Jelaskan hasil tesku",
];

export default function ChatPage() {
  const router = useRouter();
  const { state, patch } = useApp();
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [crisisMode, setCrisisMode] = useState(false);
  const [appliedLighten, setAppliedLighten] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const opening = openingMessage(state);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [state.chat.length, busy, crisisMode]);

  function send(text: string) {
    const clean = text.trim();
    if (!clean || busy) return;
    setInput("");
    setBusy(true);

    const userMsg: ChatMessage = {
      id: randomId(),
      role: "user",
      text: clean,
      at: Date.now(),
    };
    patch((s) => {
      s.chat.push(userMsg);
    });

    const reply = generateReply(clean, state);
    if (reply.crisis) setCrisisMode(true);

    setTimeout(
      () => {
        const aiMsg: ChatMessage = {
          id: randomId(),
          role: "ai",
          text: reply.text,
          at: Date.now(),
          crisis: reply.crisis,
          action: reply.action,
        };
        patch((s) => {
          s.chat.push(aiMsg);
          if (aiMsg.crisis) s.chat = s.chat.slice(-60);
        });
        setBusy(false);
      },
      reply.crisis ? 450 : 750
    );
  }

  function applyLighten() {
    patch((s) => {
      s.schedule = lightenSchedule(s.schedule);
      s.chat = s.chat.map((m) =>
        m.action === "lighten" ? { ...m, actionTaken: true } : m
      );
    });
    setAppliedLighten(true);
  }

  const streak = currentStreak(state);

  return (
    <div className="mx-auto flex min-h-dvh max-w-2xl flex-col">
      {/* ---- kepala ---- */}
      <header className="sticky top-0 z-30 -mx-4 mb-2 flex items-center gap-3 bg-[color-mix(in_srgb,var(--bg)_86%,transparent)] px-4 pb-3 pt-3 backdrop-blur-xl sm:-mx-6 sm:px-6">
        <button
          onClick={() => router.push("/beranda")}
          aria-label="Kembali"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[color:var(--border)] text-[color:var(--text-muted)]"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M10 3.5 5.5 8l4.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <div className="min-w-0 flex-1">
          <p className="display text-lg leading-tight">Pendamping</p>
          <p className="text-[0.72rem] text-[color:var(--text-faint)]">
            tahu profil, Why &amp; progresmu · streak {streak} hari
          </p>
        </div>
        <span
          aria-hidden="true"
          className="h-2 w-2 rounded-full bg-[color:var(--good)]"
          style={{ boxShadow: "0 0 8px var(--good)" }}
        />
      </header>

      {/* ---- panel krisis ---- */}
      {crisisMode && (
        <div className="mb-4">
          <CrisisPanel onDismiss={() => setCrisisMode(false)} />
        </div>
      )}

      {/* ---- percakapan ---- */}
      <div className="flex-1 space-y-4 pb-4">
        <div className="glass-quiet px-4 py-3.5">
          <p className="whitespace-pre-line text-[0.9rem] leading-relaxed text-[color:var(--text-muted)]">
            {opening}
          </p>
        </div>

        {state.chat.map((m) => (
          <div
            key={m.id}
            className={`slide-up flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className="max-w-[85%] rounded-3xl px-4 py-3"
              style={
                m.role === "user"
                  ? {
                      background: "var(--accent)",
                      color: "var(--accent-ink)",
                      borderBottomRightRadius: "8px",
                    }
                  : {
                      background: m.crisis ? "var(--danger-soft)" : "var(--surface)",
                      border: `1px solid ${m.crisis ? "color-mix(in srgb, var(--danger) 40%, transparent)" : "var(--border)"}`,
                      borderBottomLeftRadius: "8px",
                    }
              }
            >
              <p className="whitespace-pre-line text-[0.9rem] leading-relaxed">{m.text}</p>
              {m.action === "lighten" && !m.actionTaken && !appliedLighten && (
                <button
                  onClick={applyLighten}
                  className="btn btn-primary mt-3 !w-full !py-2 text-[0.82rem]"
                >
                  Terapkan: ringankan jadwal hari ini
                </button>
              )}
              {m.action === "lighten" && (m.actionTaken || appliedLighten) && (
                <p className="mt-2.5 text-[0.78rem] text-[color:var(--good)]">
                  ✓ Jadwal sudah diringankan
                </p>
              )}
            </div>
          </div>
        ))}

        {busy && (
          <div className="flex justify-start">
            <div className="glass-quiet flex items-center gap-1.5 rounded-3xl rounded-bl-lg px-4 py-3.5">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="h-1.5 w-1.5 rounded-full bg-[color:var(--accent)]"
                  style={{
                    animation: "breathe 1.3s ease-in-out infinite",
                    animationDelay: `${i * 0.18}s`,
                  }}
                />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* ---- topik cepat ---- */}
      <div className="sticky bottom-0 z-30 -mx-4 bg-[color-mix(in_srgb,var(--bg)_88%,transparent)] px-4 pb-4 pt-3 backdrop-blur-xl sm:-mx-6 sm:px-6">
        <div className="mb-2.5 flex gap-2 overflow-x-auto pb-0.5" style={{ scrollbarWidth: "none" }}>
          {QUICK.map((q) => (
            <button
              key={q}
              onClick={() => send(q)}
              disabled={busy}
              className="shrink-0 rounded-full border border-[color:var(--border)] bg-[color:var(--surface)] px-3.5 py-1.5 text-[0.76rem] font-medium text-[color:var(--text-muted)] transition-all hover:-translate-y-0.5 hover:text-[color:var(--text)] disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="flex items-end gap-2"
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(input);
              }
            }}
            rows={1}
            placeholder="Ceritakan apa saja…"
            className="field max-h-32 min-h-[46px] flex-1 resize-none !rounded-2xl py-3"
            aria-label="Tulis pesan"
          />
          <button
            type="submit"
            disabled={busy || !input.trim()}
            aria-label="Kirim"
            className="btn btn-primary !h-[46px] !w-[46px] !rounded-2xl !p-0"
            style={{ opacity: busy || !input.trim() ? 0.5 : 1 }}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M3 9h11m0 0-4-4m4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </form>
        <p className="mt-2 text-center text-[0.68rem] text-[color:var(--text-faint)]">
          Diriku bukan pengganti profesional · deteksi krisis aktif dua lapis
        </p>
      </div>
    </div>
  );
}
