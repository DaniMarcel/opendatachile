import type { DataEnvelope } from "./types";

export interface FetchWithFallbackOptions<TRaw, TOut> {
  url: string;
  fallback: TOut;
  fallbackFetchedAt: string;
  sourceName: string;
  sourceUrl: string;
  ttlSeconds: number;
  timeoutMs?: number;
  retries?: number;
  parseAndValidate: (raw: TRaw) => TOut | null;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * 3-tier resilient fetcher:
 * 1) Live API with Next.js ISR revalidate, 5s timeout, 1 fast retry (400ms backoff),
 *    and strict runtime schema validation (rejects HTML error pages or empty payloads).
 * 2) Vercel ISR stale cache (managed automatically by Next.js revalidate).
 * 3) Bundled verified snapshot fallback — guarantees zero build/runtime failures.
 */
export async function fetchWithFallback<TRaw, TOut>(
  options: FetchWithFallbackOptions<TRaw, TOut>
): Promise<DataEnvelope<TOut>> {
  const {
    url,
    fallback,
    fallbackFetchedAt,
    sourceName,
    sourceUrl,
    ttlSeconds,
    timeoutMs = 5000,
    retries = 1,
    parseAndValidate,
  } = options;

  let attempt = 0;

  while (attempt <= retries) {
    try {
      const response = await fetch(url, {
        headers: {
          Accept: "application/json",
          "User-Agent": "OpenDataChile/1.0 (+https://github.com/DaniMarcel/opendatachile)",
        },
        next: { revalidate: ttlSeconds },
        signal: AbortSignal.timeout(timeoutMs),
      });

      if (response.ok) {
        const contentType = response.headers.get("content-type") || "";
        const text = await response.text();
        // Rechaza páginas HTML de mantenimiento o bloqueos WAF con HTTP 200
        if (
          !text.trim().startsWith("<") &&
          (contentType.includes("json") || text.trim().startsWith("{") || text.trim().startsWith("["))
        ) {
          const parsed = JSON.parse(text) as TRaw;
          const validated = parseAndValidate(parsed);
          if (validated !== null) {
            return {
              data: validated,
              meta: {
                sourceName,
                sourceUrl,
                fetchedAt: new Date().toISOString(),
                isFallback: false,
                ttlSeconds,
              },
            };
          }
        }
      }
    } catch {
      // Silencia fallo transitorio y reintenta o cae al snapshot verificado
    }

    attempt += 1;
    if (attempt <= retries) {
      await sleep(400);
    }
  }

  return {
    data: fallback,
    meta: {
      sourceName,
      sourceUrl,
      fetchedAt: fallbackFetchedAt,
      isFallback: true,
      ttlSeconds,
    },
  };
}
