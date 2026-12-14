type Reading = { name: string; time_us: { ref: number; acc: number } };
type Synth = { area: { LUT4: number } };

export function formatMeasurement(body: {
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

export function CardMeasurement({ label }: { label: string }) {
  return <span className="text-xs tabular-nums text-muted-foreground">{label}</span>;
}
