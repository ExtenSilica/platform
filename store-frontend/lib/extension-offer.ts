import { loadPublications, type Publication } from "@/components/checked-on-server";
import { uniqueCountries } from "@/lib/countries";

export type CatalogEntry = {
  line: string;
  area: "Energy" | "Communication" | "Protocols";
  core: string;
  paperDoi?: string;
  /** Share of the core in the paper's real-time setting. Not an estimate. */
  usage?: { before: string; after: string; note?: string };
  /**
   * Affiliation the authors declared (ISO 3166-1 alpha-2).
   * Not inferred from an address, an email, or the account.
   */
  countries?: readonly string[];
};

export const CATALOG: Record<string, CatalogEntry> = {
  xphasor: {
    line: "Synchrophasors · PMU",
    area: "Energy",
    core: "NEORV32",
    paperDoi: "10.5281/zenodo.25168373",
    usage: { before: "12.9%", after: "2.7%" },
    countries: ["BR"],
  },
  xphasorh: {
    line: "Transformer protection · relays",
    area: "Energy",
    core: "NEORV32",
    paperDoi: "10.5281/zenodo.25169453",
    usage: { before: "16.1%", after: "4.4%" },
    countries: ["BR"],
  },
  xsatlink: {
    line: "Satellite telemetry · frame sync",
    area: "Communication",
    core: "NEORV32",
    paperDoi: "10.5281/zenodo.25169491",
    usage: {
      before: "125%",
      after: "18.6%",
      note: "In software it does not keep real time.",
    },
    countries: ["BR"],
  },
  xcrcind: {
    line: "Industrial CRC · Modbus",
    area: "Protocols",
    core: "NEORV32",
    paperDoi: "10.5281/zenodo.25169518",
    countries: ["BR"],
  },
};

export const APPLICATION_AREAS = ["Energy", "Communication", "Protocols"] as const;

export type ExtensionOffer = {
  slug: string;
  name: string;
  line: string | null;
  area: string | null;
  core: string | null;
  gain: number;
  gainLabel: string;
  sideGainLabel: string | null;
  lutDelta: number;
  areaLabel: string;
  tryLabel: string;
  license: string | null;
  openRtl: boolean;
  paperDoi: string | null;
  noFrequencyLoss: boolean;
  experiments: number;
  medianGain: number | null;
  reviewsLabel: string;
  author: string;
  /** Distinct declared affiliations, in declaration order. */
  countries: string[];
  usage: CatalogEntry["usage"] | null;
  timeBars: { label: string; ref: number; acc: number }[];
  areaBars: { label: string; without: number; with: number }[];
};

function oneDecimal(ratio: number): string {
  return (Math.round(ratio * 10) / 10).toFixed(1);
}

export function withinSeedRange(
  base: { median: number; min: number; max: number },
  ext: { median: number; min: number; max: number },
): boolean {
  const gap = Math.abs(ext.median - base.median);
  const span = Math.max(base.max - base.min, ext.max - ext.min);
  return gap <= span;
}

export function offerFromPublication(publication: Publication): ExtensionOffer | null {
  const reading = publication.readings?.find((row) => row.name === "principal")
    ?? publication.readings?.[0];
  const base = publication.synthesis?.base;
  if (!reading || !base || reading.time_us.acc <= 0) return null;

  const slug = publication.extension;
  const catalog = CATALOG[slug];
  const gain = reading.time_us.ref / reading.time_us.acc;
  const side = publication.readings?.find((row) => row.name === "zbb_both");
  const sideGain = side && side.time_us.acc > 0 ? side.time_us.ref / side.time_us.acc : null;

  // When the publication holds Zbb fixed, that pair is the CFU area cost.
  const areaSide = publication.synthesis?.zbbboth ?? publication.synthesis?.ext;
  if (!areaSide) return null;
  const lutDelta = areaSide.area.LUT4 - base.area.LUT4;
  const pct = Math.round((100 * lutDelta) / base.area.LUT4);
  const sign = lutDelta > 0 ? "+" : "";
  const extFmax = (publication.synthesis?.zbbboth ?? publication.synthesis?.ext)?.fmax_mhz;
  const noFrequencyLoss = extFmax ? withinSeedRange(base.fmax_mhz, extFmax) : false;

  const timeBars = [
    {
      label: side ? "Each side on its own core" : "Time",
      ref: reading.time_us.ref,
      acc: reading.time_us.acc,
    },
  ];
  if (side) {
    timeBars.push({
      label: "Zbb on both sides",
      ref: side.time_us.ref,
      acc: side.time_us.acc,
    });
  }

  return {
    slug,
    name: slug.charAt(0).toUpperCase() + slug.slice(1),
    line: catalog?.line ?? null,
    area: catalog?.area ?? null,
    core: catalog?.core ?? null,
    gain,
    gainLabel: `${oneDecimal(gain)}× faster`,
    sideGainLabel: sideGain != null ? `Zbb on both sides: ${oneDecimal(sideGain)}×` : null,
    lutDelta,
    areaLabel: `${sign}${lutDelta} LUT4 · ${sign}${pct}% of the core`,
    tryLabel: "Test on your code",
    license: publication.license ?? null,
    openRtl: publication.open_rtl === true,
    paperDoi: catalog?.paperDoi ?? null,
    noFrequencyLoss,
    experiments: 0,
    medianGain: null,
    reviewsLabel: "Be the first",
    author: publication.author || "ExtenSilica",
    countries: uniqueCountries(catalog?.countries),
    usage: catalog?.usage ?? null,
    timeBars,
    areaBars: [
      {
        label: publication.synthesis?.zbbboth ? "Area, Zbb held fixed" : "Area",
        without: base.area.LUT4,
        with: areaSide.area.LUT4,
      },
    ],
  };
}

export function withMeasuredTry(
  offer: ExtensionOffer,
  seconds: number | undefined,
): ExtensionOffer {
  if (seconds == null || !Number.isFinite(seconds)) return offer;
  const shown = (Math.round(seconds * 10) / 10).toFixed(1);
  return { ...offer, tryLabel: `Test on your code in ~${shown} s` };
}

export async function loadOffers(slugs: string[]): Promise<Record<string, ExtensionOffer>> {
  const pairs = await Promise.all(
    slugs.map(async (slug) => {
      const publications = await loadPublications(slug);
      const offer = publications[0] ? offerFromPublication(publications[0]) : null;
      return [slug, offer] as const;
    }),
  );
  const offers: Record<string, ExtensionOffer> = {};
  for (const [slug, offer] of pairs) {
    if (offer) offers[slug] = offer;
  }
  return offers;
}

export function compareOffers(
  rank: "gain" | "area" | "experiments",
  a: ExtensionOffer | undefined,
  b: ExtensionOffer | undefined,
): number {
  if (rank === "area") {
    return (a?.lutDelta ?? Number.POSITIVE_INFINITY) - (b?.lutDelta ?? Number.POSITIVE_INFINITY);
  }
  if (rank === "experiments") {
    return (b?.experiments ?? -1) - (a?.experiments ?? -1);
  }
  return (b?.gain ?? -1) - (a?.gain ?? -1);
}
