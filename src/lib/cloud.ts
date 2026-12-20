/* ============================================================
   Cadangan awan (opsional) — Supabase.
   Payload yang diunggah SUDAH terenkripsi (kunci dari kata
   sandi pengguna); server hanya menyimpan amplopnya.
   ============================================================ */

import { createClient, type Session, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const cloudConfigured = !!(url && key);

let client: SupabaseClient | null = null;

export function cloudClient(): SupabaseClient | null {
  if (!cloudConfigured || !url || !key) return null;
  if (!client) {
    client = createClient(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        storageKey: "diriku.cloud.auth",
      },
    });
  }
  return client;
}

export async function cloudSession(): Promise<Session | null> {
  const c = cloudClient();
  if (!c) return null;
  const { data } = await c.auth.getSession();
  return data.session;
}

/** Sambungkan akun awan (email+sama dengan akun lokal). Null = sukses. */
export async function cloudConnect(
  email: string,
  password: string
): Promise<string | null> {
  const c = cloudClient();
  if (!c) return "Cadangan awan belum dikonfigurasi.";
  const { error: signInErr } = await c.auth.signInWithPassword({ email, password });
  if (!signInErr) return null;
  if (signInErr.message?.toLowerCase().includes("invalid login")) {
    const { error: signUpErr } = await c.auth.signUp({ email, password });
    if (!signUpErr) return null;
    return `Gagal membuat akun awan: ${signUpErr.message}`;
  }
  return `Gagal menyambung: ${signInErr.message}`;
}

export async function cloudDisconnect(): Promise<void> {
  const c = cloudClient();
  if (c) await c.auth.signOut();
}

export async function cloudUpload(payload: unknown): Promise<string | null> {
  const c = cloudClient();
  if (!c) return "Belum tersambung.";
  const { data } = await c.auth.getSession();
  const uid = data.session?.user.id;
  if (!uid) return "Sesi awan tidak aktif.";
  const { error } = await c
    .from("diriku_backups")
    .upsert(
      { user_id: uid, payload: JSON.stringify(payload), updated_at: new Date().toISOString() },
      { onConflict: "user_id" }
    );
  return error ? `Gagal unggah: ${error.message}` : null;
}

export async function cloudDownload(): Promise<string | null> {
  const c = cloudClient();
  if (!c) return "Belum tersambung.";
  const { data } = await c.auth.getSession();
  const uid = data.session?.user.id;
  if (!uid) return "Sesi awan tidak aktif.";
  const { data: row, error } = await c
    .from("diriku_backups")
    .select("payload")
    .eq("user_id", uid)
    .maybeSingle();
  if (error) return `Gagal unduh: ${error.message}`;
  return row?.payload ?? null;
}

export async function cloudDelete(): Promise<string | null> {
  const c = cloudClient();
  if (!c) return "Belum tersambung.";
  const { data } = await c.auth.getSession();
  const uid = data.session?.user.id;
  if (!uid) return "Sesi awan tidak aktif.";
  const { error } = await c.from("diriku_backups").delete().eq("user_id", uid);
  return error ? `Gagal hapus: ${error.message}` : null;
}
