"use client";

import { useEffect } from "react";
import { useApp } from "@/lib/store";
import { Reveal } from "@/components/reveal";

const aiStyles = [
  { id: "lembut", label: "Lembut", desc: "Menenangkan, banyak ruang untuk bernapas." },
  { id: "tegas", label: "Tegas tapi ramah", desc: "Langsung ke inti, tetap sopan." },
  { id: "santai", label: "Santai", desc: "Ngobrol kayak teman dekat." },
] as const;

export default function PengaturanPage() {
  const { state, patch, logout } = useApp();

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", state.settings.theme);
  }, [state.settings.theme]);

  return (
    <div className="space-y-5">
      <Reveal>
        <h1 className="display text-3xl">Pengaturan</h1>
        <p className="mt-2 text-sm text-[color:var(--text-muted)]">
          Profil, gaya AI, pengingat, privasi, dan bantuan.
        </p>
      </Reveal>

      <Reveal delay={100} className="glass p-6">
        <h2 className="font-semibold">Tampilan</h2>
        <div className="mt-3 flex gap-2">
          {(["dark", "light"] as const).map((theme) => (
            <button
              key={theme}
              onClick={() => patch((s) => void (s.settings.theme = theme))}
              data-selected={state.settings.theme === theme}
              className="choice flex-1 !rounded-xl text-center"
            >
              <span className="text-sm font-semibold">
                {theme === "dark" ? "Gelap (hutan)" : "Terang (kertas)"}
              </span>
            </button>
          ))}
        </div>
      </Reveal>

      <Reveal delay={180} className="glass p-6">
        <h2 className="font-semibold">Gaya AI pendamping</h2>
        <div className="mt-3 space-y-2">
          {aiStyles.map((style) => (
            <button
              key={style.id}
              onClick={() => patch((s) => void (s.settings.aiStyle = style.id))}
              data-selected={state.settings.aiStyle === style.id}
              className="choice w-full"
            >
              <span className="text-sm font-semibold">{style.label}</span>
              <span className="mt-0.5 block text-[0.8rem] text-[color:var(--text-muted)]">
                {style.desc}
              </span>
            </button>
          ))}
        </div>
      </Reveal>

      <Reveal delay={260} className="glass-quiet flex items-center justify-between p-5">
        <div>
          <p className="font-semibold">{state.profile.nickname}</p>
          <p className="text-sm text-[color:var(--text-muted)]">{state.email}</p>
        </div>
        <button onClick={() => void logout()} className="btn btn-ghost !py-2 !px-4 text-sm">
          Keluar
        </button>
      </Reveal>
    </div>
  );
}
