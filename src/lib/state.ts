import type { AppState, ConsentFlags, Profile } from "./types";
import { decryptJSON, encryptJSON } from "./crypto";

/** Bagian state yang wajib terenkripsi di penyimpanan (PRD §12 & Kriteria 8). */
export type SensitiveKeys = "assessment" | "journals" | "chat" | "why" | "profile";

export type SerializedState = Omit<AppState, SensitiveKeys> & {
  profile?: Profile; // legacy plaintext field; migrated into vault on next save
  vault: Partial<Record<SensitiveKeys, string>>;
};

const SENSITIVE_LIST: SensitiveKeys[] = ["assessment", "journals", "chat", "why", "profile"];

export function freshState(input: {
  email: string;
  userId: string;
  nickname: string;
  birthDate: string;
  zodiac: string;
  consents: ConsentFlags;
}): AppState {
  const now = Date.now();
  const profile: Profile = {
    nickname: input.nickname,
    birthDate: input.birthDate,
    zodiac: input.zodiac,
    timezone:
      typeof Intl !== "undefined"
        ? Intl.DateTimeFormat().resolvedOptions().timeZone
        : "Asia/Jakarta",
    language: "id",
    consents: input.consents,
    changeAreas: [],
    onboardingDone: false,
  };

  return {
    v: 1,
    email: input.email.toLowerCase(),
    userId: input.userId,
    profile,
    habits: [],
    habitLogs: [],
    schedule: [],
    moods: [],
    gamification: { xp: 0, freezes: 1, usedDates: [], badges: [], bestStreak: 0 },
    weeklyReviews: [],
    settings: {
      theme: "dark",
      aiStyle: "lembut",
      reminders: {
        enabled: true,
        maxPerDay: 3,
        quietStart: "22:00",
        quietEnd: "06:00",
        habits: true,
        why: true,
        weekly: true,
      },
      quoteEnabled: true,
    },
    activityDates: [],
    quoteState: null,
    createdAt: now,
    updatedAt: now,
    assessment: null,
    journals: [],
    chat: [],
    why: "",
  };
}

/** Serialisasi: bagian sensitif dienkripsi dengan kunci milik pengguna. */
export async function packState(
  state: AppState,
  key: CryptoKey
): Promise<SerializedState> {
  const { assessment, journals, chat, why, profile, ...rest } = state;
  const vault = {} as Record<SensitiveKeys, string>;
  vault.assessment = await encryptJSON(key, assessment);
  vault.journals = await encryptJSON(key, journals);
  vault.chat = await encryptJSON(key, chat);
  vault.why = await encryptJSON(key, why);
  vault.profile = await encryptJSON(key, profile);
  return { ...rest, updatedAt: Date.now(), vault };
}

/** Deserialisasi saat dibuka dengan kunci yang benar. */
export async function unpackState(
  doc: SerializedState,
  key: CryptoKey
): Promise<AppState> {
  const { vault, ...rest } = doc;
  const legacyProfile = (doc as SerializedState).profile;
  const [assessment, journals, chat, why, profile] = await Promise.all([
    decryptJSON<AppState["assessment"]>(key, vault.assessment!),
    decryptJSON<AppState["journals"]>(key, vault.journals!),
    decryptJSON<AppState["chat"]>(key, vault.chat!),
    decryptJSON<string>(key, vault.why!),
    vault.profile ? decryptJSON<Profile>(key, vault.profile) : Promise.resolve(legacyProfile ?? (rest as AppState).profile),
  ]);
  return { ...rest, profile, assessment, journals, chat, why };
}

export const SENSITIVE_FIELDS = SENSITIVE_LIST;
