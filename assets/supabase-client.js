import { SUPABASE_URL, SUPABASE_ANON_KEY } from './supabase-config.js';

let clientPromise;
export const isConfigured = () => Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export function getSupabaseClient() {
  if (!isConfigured()) {
    const error = new Error('Configure SUPABASE_URL e SUPABASE_ANON_KEY em assets/supabase-config.js.');
    error.code = 'SUPABASE_NOT_CONFIGURED';
    return Promise.reject(error);
  }
  if (!clientPromise) clientPromise = import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm')
    .then(({ createClient }) => createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    }))
    .catch(error => { clientPromise = null; throw error; });
  return clientPromise;
}
