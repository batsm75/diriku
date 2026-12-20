import type { AppState } from "./types";

function download(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/** Ekspor seluruh data (JSON) — hak pengguna atas datanya (PRD §6.11). */
export function exportJSON(state: AppState) {
  const payload = {
    exportedAt: new Date().toISOString(),
    app: "Diriku",
    profile: state.profile,
    assessment: state.assessment,
    pastResults: state.pastResults ?? [],
    why: state.why,
    habits: state.habits,
    habitLogs: state.habitLogs,
    schedule: state.schedule,
    moods: state.moods,
    journals: state.journals,
    chat: state.chat,
    weeklyReviews: state.weeklyReviews,
    gamification: state.gamification,
    settings: state.settings,
  };
  download(
    `diriku-data-${new Date().toISOString().slice(0, 10)}.json`,
    JSON.stringify(payload, null, 2),
    "application/json"
  );
}

/** Ekspor kebiasaan (CSV) — ringkas untuk spreadsheet. */
export function exportHabitCSV(state: AppState) {
  const habitName = new Map(state.habits.map((h) => [h.id, h.name]));
  const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const rows = [
    ["tanggal", "kebiasaan", "mode", "catatan"].join(","),
    ...[...state.habitLogs]
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((l) =>
        [
          l.date,
          esc(habitName.get(l.habitId) ?? l.habitId),
          l.mode,
          esc(l.note ?? ""),
        ].join(",")
      ),
  ];
  download(
    `diriku-kebiasaan-${new Date().toISOString().slice(0, 10)}.csv`,
    rows.join("\n"),
    "text/csv;charset=utf-8"
  );
}

/** Ekspor mood (CSV). */
export function exportMoodCSV(state: AppState) {
  const rows = [
    ["tanggal", "mood", "energi", "catatan"].join(","),
    ...[...state.moods]
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((m) =>
        [m.date, m.mood, m.energy, `"${(m.note ?? "").replace(/"/g, '""')}"`].join(",")
      ),
  ];
  download(
    `diriku-mood-${new Date().toISOString().slice(0, 10)}.csv`,
    rows.join("\n"),
    "text/csv;charset=utf-8"
  );
}
