import { NextResponse } from "next/server";
import { getSiteUrl } from "@/lib/config/site";
import { getSaludStatsByComuna } from "@/lib/data/salud";
import { getAllComunas, getTerritorioMeta } from "@/lib/data/territorio";

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const regionFilter = (searchParams.get("region") || "").trim().toLowerCase();
  const q = normalize(searchParams.get("q") || "");
  const limitParam = Number(searchParams.get("limit") || "0");
  const baseUrl = getSiteUrl();

  let comunas = getAllComunas();

  if (regionFilter) {
    comunas = comunas.filter(
      (c) => c.regionSlug === regionFilter || c.regionCode === regionFilter
    );
  }

  if (q) {
    comunas = comunas.filter(
      (c) =>
        normalize(c.nombre).includes(q) ||
        normalize(c.provincia).includes(q) ||
        normalize(c.regionCorto).includes(q) ||
        c.code.includes(q)
    );
  }

  const totalMatches = comunas.length;
  if (Number.isFinite(limitParam) && limitParam > 0) {
    comunas = comunas.slice(0, Math.min(limitParam, 346));
  }

  const data = comunas.map((c) => {
    const salud = getSaludStatsByComuna(c.slug);
    return {
      ...c,
      url: `${baseUrl}/comuna/${c.slug}`,
      salud: {
        centrosVigentes: salud.vigentes,
        urgencias: salud.urgencias,
        hospitales: salud.hospitales,
        cesfam: salud.cesfam,
      },
    };
  });

  const meta = getTerritorioMeta();

  return NextResponse.json(
    {
      count: data.length,
      totalMatches,
      source: meta.sourceName,
      sourceUrl: meta.sourceUrl,
      updatedAt: meta.updatedAt,
      data,
    },
    {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    }
  );
}
