// Short, readable place name for the header, e.g. "Metrostation, Tatapuram, Marine Drive".
const PLUS_CODE = /\b[23456789CFGHJMPQRVWX]{4,8}\+[23456789CFGHJMPQRVWX]{2,3}\b/gi;
const REGION = /^(kerala|keralam|india)$/i;

export function shortPlaceName(address: {
  address_line?: string | null;
  city?: string | null;
}): string {
  const city = (address.city || "").trim();
  const seen = new Set<string>();
  const parts: string[] = [];

  for (const raw of (address.address_line || "").split(",")) {
    const part = raw
      .replace(PLUS_CODE, "")
      .replace(/\b\d{6}\b/g, "")
      .replace(/^[\s-]+|[\s-]+$/g, "");
    const key = part.toLowerCase();
    if (!part || REGION.test(part) || seen.has(key)) continue;
    if (["kochi", "ernakulam", city.toLowerCase()].includes(key)) continue;
    seen.add(key);
    parts.push(part.charAt(0).toUpperCase() + part.slice(1));
  }

  return parts.slice(0, 3).join(", ") || city;
}
