import { NextResponse } from "next/server";
import { getSiteUrl } from "@/lib/config/site";
import { getAllUrgencias, getDeisSnapshotMeta, getDeisSummary } from "@/lib/data/salud";

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const comunaFilter = (searchParams.get("comuna") || "").trim().toLowerCase();
  const regionFilter = (searchParams.get("region") || "").trim().toLowerCase();
  const tipoFilter = (searchParams.get("tipo") || "").trim().toLowerCase();
  const q = normalize(searchParams.get("q") || "");
  const limitParam = Number(searchParams.get("limit") || "0");
  const baseUrl = getSiteUrl();

  let urgencias = getAllUrgencias();

  if (comunaFilter) {
    urgencias = urgencias.filter((u) => u.comunaSlug === comunaFilter);
  }

  if (regionFilter) {
    urgencias = urgencias.filter((u) => u.regionSlug === regionFilter);
  }

  if (tipoFilter) {
    urgencias = urgencias.filter((u) => {
      const tu = normalize(u.tipoUrgencia || u.tipo);
      if (tipoFilter === "ueh") return tu.includes("hospitalaria") || tu.includes("ueh");
      if (tipoFilter === "sar") return tu.includes("sar");
      if (tipoFilter === "sapu") return tu.includes("sapu");
      if (tipoFilter === "sur") return tu.includes("sur");
      return tu.includes(normalize(tipoFilter));
    });
  }

  if (q) {
    urgencias = urgencias.filter(
      (u) =>
        normalize(u.nombre).includes(q) ||
        normalize(u.comunaNombre).includes(q) ||
        normalize(u.direccion).includes(q)
    );
  }

  const totalMatches = urgencias.length;
  if (Number.isFinite(limitParam) && limitParam > 0) {
    urgencias = urgencias.slice(0, Math.min(limitParam, 1000));
  }

  const meta = getDeisSnapshotMeta();
  const summary = getDeisSummary();

  return NextResponse.json(
    {
      count: urgencias.length,
      totalMatches,
      summary,
      source: meta.sourceName,
      sourceUrl: meta.sourceUrl,
      updatedAt: meta.fetchedAt,
      emergencyPhones: {
        samu: "131",
        saludResponde: "600 360 7777",
      },
      data: urgencias.map((u) => ({
        ...u,
        comunaUrl: `${baseUrl}/comuna/${u.comunaSlug}`,
      })),
    },
    {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    }
  );
}
