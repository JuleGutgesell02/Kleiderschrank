// Supabase-Zugangsdaten. Beide Werte sind öffentlich (sie landen ohnehin im Browser).
// Fehlen sie, läuft die App im Demo-Modus.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const supabaseEingerichtet = Boolean(SUPABASE_URL && SUPABASE_KEY);

export const FOTO_BUCKET = "kleidung";
