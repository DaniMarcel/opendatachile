const clIntFormatter = new Intl.NumberFormat("es-CL", {
  maximumFractionDigits: 0,
});

const clDec2Formatter = new Intl.NumberFormat("es-CL", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const clDateFormatter = new Intl.DateTimeFormat("es-CL", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "America/Santiago",
});

const clShortDateFormatter = new Intl.DateTimeFormat("es-CL", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "America/Santiago",
});

export function formatNumber(value: number): string {
  return clIntFormatter.format(Math.round(value));
}

export function formatClp(value: number, decimals = 0): string {
  if (decimals === 2) {
    return `$${clDec2Formatter.format(value)}`;
  }
  return `$${clIntFormatter.format(Math.round(value))}`;
}

export function formatDateLong(isoOrDate: string): string {
  if (!isoOrDate) return "Fecha no disponible";
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(isoOrDate)
    ? `${isoOrDate}T12:00:00-03:00`
    : isoOrDate;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return isoOrDate;
  return clDateFormatter.format(date);
}

export function formatDateShort(isoOrDate: string): string {
  if (!isoOrDate) return "—";
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(isoOrDate)
    ? `${isoOrDate}T12:00:00-03:00`
    : isoOrDate;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return isoOrDate;
  return clShortDateFormatter.format(date);
}

export function sanitizePhoneHref(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, "");
  return digits ? `tel:${digits}` : "";
}

export function buildGoogleMapsUrl(
  lat: number | null,
  lon: number | null,
  fallbackQuery: string
): string {
  if (lat !== null && lon !== null && Number.isFinite(lat) && Number.isFinite(lon)) {
    return `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fallbackQuery)}`;
}
