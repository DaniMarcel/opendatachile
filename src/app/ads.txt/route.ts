import { getAdSenseId } from "@/lib/config/site";

export const revalidate = 3600;

export function GET() {
  const adsenseId = getAdSenseId();

  if (!adsenseId) {
    const placeholder = [
      "# ads.txt — OpenDataChile",
      "# Configura NEXT_PUBLIC_ADSENSE_ID=ca-pub-XXXXXXXXXXXXXXXX en Vercel para activar automáticamente este archivo.",
    ].join("\n");

    return new Response(`${placeholder}\n`, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    });
  }

  const pubId = adsenseId.replace(/^ca-/, "");
  const line = `google.com, ${pubId}, DIRECT, f08c47fec0942fa0\n`;

  return new Response(line, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
