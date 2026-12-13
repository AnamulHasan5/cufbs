export interface SupabaseEnv {
  url: string;
  anonKey: string;
}

/**
 * Returns the public Supabase settings, or null when the site runs without a
 * database (local preview). Both values are public by design; row-level security
 * in supabase/schema.sql is what protects the data.
 */
export function supabaseEnv(): SupabaseEnv | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  return { url, anonKey };
}

export function isSupabaseConfigured(): boolean {
  return supabaseEnv() !== null;
}
