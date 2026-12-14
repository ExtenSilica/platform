"use client";

import { useEffect, useState } from "react";

const EXPERIMENT_API =
  process.env.NEXT_PUBLIC_EXPERIMENT_API ?? "https://api.extensilica.com";

type Reading = { name: string; time_us: { ref: number; acc: number } };
type Synth = { area: { LUT4: number } };

function formatMeasurement(body: {
  publications?: Array<{
    readings?: Reading[];
    synthesis?: Record<string, Synth>;
  }>;
}): string | null {
  const publication = body.publications?.[0];
  const reading = publication?.readings?.find((row) => row.name === "principal")
    ?? publication?.readings?.[0];
  const base = publication?.synthesis?.base?.area.LUT4;
  const ext = publication?.synthesis?.ext?.area.LUT4;
  if (!reading || base == null || ext == null || reading.time_us.acc <= 0) return null;
  const gain = reading.time_us.ref / reading.time_us.acc;
  const luts = ext - base;
  const sign = luts > 0 ? "+" : "";
  return `${gain.toFixed(2)}× time · ${sign}${luts} LUT4`;
}

export function CardMeasurement({ slug }: { slug: string }) {
  const [label, setLabel] = useState<string | null>(null);

  useEffect(() => {
    let stop = false;
    fetch(`${EXPERIMENT_API}/publications/${slug}`)
      .then((response) => (response.ok ? response.json() : null))
      .then((body) => {
        if (stop || !body) return;
        setLabel(formatMeasurement(body));
      })
      .catch(() => {});
    return () => {
      stop = true;
    };
  }, [slug]);

  if (!label) return <span className="text-xs text-muted-foreground">Measured on RTL</span>;
  return <span className="text-xs tabular-nums text-muted-foreground">{label}</span>;
}
