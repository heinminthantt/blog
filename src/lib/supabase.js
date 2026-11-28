// src/lib/supabase.js
//
// One Supabase client factory for the whole blog, built only from the
// public URL + publishable key (never a secret key). Returns null when
// the env vars are absent, so callers can fall back gracefully (the
// public pages fall back to the markdown files in content/).
//
// Server-side reads go through a fetch that opts into Next.js ISR
// (revalidate 60s, matching the route segment config) and times out
// quickly, so a paused free-plan project can never hang a render.

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

function serverFetch(url, options = {}) {
  const { signal, ...rest } = options;
  return fetch(url, {
    ...rest,
    signal: signal ?? AbortSignal.timeout(8000),
    next: { revalidate: 60 },
  });
}

let serverClient = null;
let browserClient = null;

export function getSupabase() {
  if (!isSupabaseConfigured) return null;
  if (typeof window === "undefined") {
    if (!serverClient) {
      serverClient = createClient(supabaseUrl, supabaseKey, {
        global: { fetch: serverFetch },
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      });
    }
    return serverClient;
  }
  if (!browserClient) {
    browserClient = createClient(supabaseUrl, supabaseKey);
  }
  return browserClient;
}
