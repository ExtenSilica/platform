export type CountryRank = {
  code: string;
  name: string;
  extensions: number;
};

export function countryName(code: string): string | null {
  const upper = code.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(upper)) return null;
  try {
    const name = new Intl.DisplayNames(["en"], { type: "region" }).of(upper);
    if (!name || name.toUpperCase() === upper) return null;
    return name;
  } catch {
    return null;
  }
}

/** Distinct declared affiliations, in the order the author wrote them. */
export function uniqueCountries(codes: readonly string[] | undefined): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of codes ?? []) {
    const code = raw.trim().toUpperCase();
    if (seen.has(code) || !countryName(code)) continue;
    seen.add(code);
    out.push(code);
  }
  return out;
}

/**
 * One credit per distinct country on a listed, measured extension.
 * Two authors from the same country count once.
 */
export function rankCountries(
  offers: readonly { countries: readonly string[] }[],
): CountryRank[] {
  const counts = new Map<string, number>();
  for (const offer of offers) {
    for (const code of uniqueCountries(offer.countries)) {
      counts.set(code, (counts.get(code) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .map(([code, extensions]) => ({
      code,
      name: countryName(code) ?? code,
      extensions,
    }))
    .sort((a, b) => b.extensions - a.extensions || a.name.localeCompare(b.name));
}
