import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

// Apify scraping runs synchronously inside the webhook call and can take
// 10–60+ seconds, so give the round trip plenty of headroom.
export const maxDuration = 300;

const WEBHOOK_TIMEOUT_MS = 240_000;

export async function POST(request: Request) {
  let body: { query?: string; category?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const query = body.query?.trim();
  const category = body.category?.trim() || "Other";
  if (!query) {
    return NextResponse.json({ error: "Query is required" }, { status: 400 });
  }

  const webhookUrl = process.env.N8N_WEBHOOK_URL;
  if (!webhookUrl) {
    return NextResponse.json(
      { error: "N8N_WEBHOOK_URL is not configured" },
      { status: 500 }
    );
  }

  // Buffer backwards to tolerate clock skew between this server and Supabase.
  const submittedAt = new Date(Date.now() - 60_000).toISOString();

  let webhookRes: Response;
  try {
    webhookRes = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, category }),
      signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS),
      cache: "no-store",
    });
  } catch (err) {
    const timedOut = err instanceof Error && err.name === "TimeoutError";
    return NextResponse.json(
      {
        error: timedOut
          ? "The scrape is taking longer than expected. It may still complete — check All Searches in a minute."
          : "Could not reach the scraping service. Please try again.",
      },
      { status: 504 }
    );
  }

  if (!webhookRes.ok) {
    return NextResponse.json(
      { error: `Scraping service returned an error (${webhookRes.status}).` },
      { status: 502 }
    );
  }

  const payload = await webhookRes.json().catch(() => ({}));
  const resultCount = Array.isArray(payload?.results)
    ? payload.results.length
    : null;

  // The webhook responds with the scraped results but not the search row id,
  // so find the row n8n just created for this query.
  const { data: search, error } = await supabaseAdmin()
    .from("searches")
    .select("id, status, result_count")
    .eq("query", query)
    .gte("created_at", submittedAt)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: `Scrape finished but reading Supabase failed: ${error.message}` },
      { status: 500 }
    );
  }
  if (!search) {
    return NextResponse.json(
      { error: "Scrape finished but no search record was found in Supabase." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    searchId: search.id,
    resultCount: search.result_count ?? resultCount,
  });
}
