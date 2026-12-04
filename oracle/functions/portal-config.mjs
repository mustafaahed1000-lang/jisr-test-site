import { json, envConfig } from './lib/portal.mjs';

export default async () => {
  const { supabaseUrl, supabaseAnonKey } = envConfig();
  if (!supabaseUrl || !supabaseAnonKey) return json({ error: 'اتصال Supabase غير مضبوط على الخادم.' }, 503);
  try { new URL(supabaseUrl); } catch { return json({ error: 'رابط Supabase غير صالح في إعداد الخادم.' }, 503); }
  // The anon key is intentionally public and constrained by database RLS. No service-role key is returned.
  return json({ supabaseUrl, supabaseAnonKey });
};
