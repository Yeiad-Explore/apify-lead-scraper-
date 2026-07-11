import { createClient, SupabaseClient } from "@supabase/supabase-js";

let readClient: SupabaseClient | null = null;

/**
 * n8n writes rows outside of Next.js's request/response cycle, so every
 * Supabase read has to bypass Next's fetch cache — otherwise a page can
 * serve a response cached before a row existed. `dynamic = "force-dynamic"`
 * on each page covers route-level caching; this covers the underlying
 * fetch calls supabase-js makes, in case they don't inherit that setting.
 */
const noStoreFetch: typeof fetch = (input, init) =>
  fetch(input, { ...init, cache: "no-store" });

/**
 * Anon-key client used by server components for all reads.
 * Created lazily so a missing env var fails with a clear message
 * at request time instead of crashing the build.
 */
export function supabaseRead(): SupabaseClient {
  if (readClient) return readClient;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY — add them to .env.local"
    );
  }
  readClient = createClient(url, key, {
    auth: { persistSession: false },
    global: { fetch: noStoreFetch },
  });
  return readClient;
}

/**
 * Service-role client, server-only. Used by the /api/search route handler.
 */
export function supabaseAdmin(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY — add them to .env.local"
    );
  }
  return createClient(url, key, {
    auth: { persistSession: false },
    global: { fetch: noStoreFetch },
  });
}
