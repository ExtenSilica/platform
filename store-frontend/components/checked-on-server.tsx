const EXPERIMENT_API =
  process.env.NEXT_PUBLIC_EXPERIMENT_API ?? "https://api.extensilica.com";

type Area = { LUT4: number; FF: number; DP16KD: number; MULT18: number };
type Fmax = { median: number; min: number; max: number };
type Side = { march: string; xcfu: boolean; zbb: boolean; fast_shift: boolean };
type Reading = {
  name: string;
  cycles: { ref: number; acc: number; calib_ref: number; calib_acc: number };
  time_us: { ref: number; acc: number };
  note?: string;
};

export type Publication = {
  id: string;
  extension: string;
  version?: string;
  license?: string;
  author?: string;
  open_rtl?: boolean;
  adopt?: { kind: string; url?: string; contact?: string };
  sides?: Record<string, Side | null>;
  synthesis?: Record<string, { area: Area; fmax_mhz: Fmax }>;
  readings?: Reading[];
  encoding_warnings?: string[];
  checked?: string[];
};

function describeReading(reading: Reading, net: boolean): string {
  const ratio = reading.time_us.acc > 0 ? reading.time_us.ref / reading.time_us.acc : 0;
  const gain = (Math.round(ratio * 10) / 10).toFixed(1);
  const refCycles = (net ? reading.cycles.ref - reading.cycles.calib_ref : reading.cycles.ref).toLocaleString("en-US");
  const accCycles = (net ? reading.cycles.acc - reading.cycles.calib_acc : reading.cycles.acc).toLocaleString("en-US");
  const refUs = reading.time_us.ref.toLocaleString("en-US");
  const accUs = reading.time_us.acc.toLocaleString("en-US");
  const empty = net ? ` The empty call is ${reading.cycles.calib_ref} cycles.` : "";
  const numbers = `The reference takes ${refCycles} cycles and ${refUs} µs. The extension takes ${accCycles} cycles and ${accUs} µs, ${gain}× faster.${empty}`;
  if (reading.name === "zbb_both") {
    return `With Zbb on both sides, the reference takes ${refCycles} cycles and ${refUs} µs. The extension takes ${accCycles} cycles and ${accUs} µs, ${gain}× faster. The reference time uses the Fmax of the Zbb core without the extension.`;
  }
  return numbers;
}

export async function loadPublications(slug: string): Promise<Publication[]> {
  try {
    const response = await fetch(`${EXPERIMENT_API}/publications/${slug}`, {
      next: { revalidate: 60 },
    });
    if (!response.ok) return [];
    const body = (await response.json()) as { publications?: Publication[] };
    return body.publications ?? [];
  } catch {
    return [];
  }
}

export function measuredIsa(publications: Publication[]): string | null {
  const side = publications[0]?.sides?.acc;
  if (!side?.march) return null;
  return side.xcfu ? `${side.march} + Xcfu` : side.march;
}

function sideLine(label: string, side: Side) {
  return (
    <p key={label} className="text-sm">
      <span className="font-medium">{label}.</span> {side.march}, Xcfu {side.xcfu ? "on" : "off"},
      Zbb {side.zbb ? "on" : "off"}, fast shifter {side.fast_shift ? "on" : "off"}
    </p>
  );
}

export async function CheckedOnServer({ slug }: { slug: string }) {
  const publications = await loadPublications(slug);
  if (publications.length === 0) return null;
  return (
    <section id="checked" className="scroll-mt-20 border-t pt-10 first:border-0 first:pt-0">
      <h2 className="mb-5 text-lg font-semibold">Measurement details</h2>
      <div className="space-y-6">
        {publications.map((item) => (
          <article key={item.id} className="rounded-lg border bg-background p-4 text-sm">
            <p className="mb-3 text-muted-foreground">
              Publication {item.id}. License {item.license}. Author {item.author}.
            </p>
            <p className="mb-3">
              The reference program and the extension run in the same binary.
              The reference time uses the Fmax of the core without the CFU.
            </p>
            {item.checked && (
              <p className="mb-3">Checked: {item.checked.join(", ")}.</p>
            )}
            {item.sides && (
              <div className="mb-3 space-y-1">
                {item.sides.ref && sideLine("Reference core", item.sides.ref)}
                {item.sides.acc && sideLine("Extension core", item.sides.acc)}
                {item.sides.zbb_both && sideLine("Zbb on both sides", item.sides.zbb_both)}
              </div>
            )}
            {item.synthesis && (
              <table className="mb-3 w-full text-left">
                <thead>
                  <tr className="text-muted-foreground">
                    <th className="py-1 pr-3 font-medium">Core</th>
                    <th className="py-1 pr-3 font-medium">LUT4</th>
                    <th className="py-1 pr-3 font-medium">FF</th>
                    <th className="py-1 pr-3 font-medium">Fmax median</th>
                    <th className="py-1 font-medium">Fmax range</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(item.synthesis).map(([name, row]) => (
                    <tr key={name}>
                      <td className="py-1 pr-3">{name}</td>
                      <td className="py-1 pr-3">{row.area.LUT4}</td>
                      <td className="py-1 pr-3">{row.area.FF}</td>
                      <td className="py-1 pr-3">{row.fmax_mhz.median} MHz</td>
                      <td className="py-1">{row.fmax_mhz.min}–{row.fmax_mhz.max} MHz</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <p className="mb-3">Energy: not measured.</p>
            {item.synthesis?.base && (item.synthesis.zbbboth ?? item.synthesis.ext) && (
              <p className="mb-3">
                {(() => {
                  const baseF = item.synthesis!.base.fmax_mhz;
                  const extF = (item.synthesis!.zbbboth ?? item.synthesis!.ext).fmax_mhz;
                  const gap = Math.abs(extF.median - baseF.median);
                  const span = Math.max(baseF.max - baseF.min, extF.max - extF.min);
                  if (gap <= span) {
                    return "No significant frequency loss: the median Fmax gap is inside the wider seed span. The flow does not separate a critical-path move from placement noise.";
                  }
                  if (extF.median < baseF.median) {
                    const loss = Math.round(((baseF.median - extF.median) / baseF.median) * 100);
                    return `Frequency loss of ${loss}%: median Fmax goes from ${baseF.median.toFixed(2)} MHz to ${extF.median.toFixed(2)} MHz (${extF.min.toFixed(2)}–${extF.max.toFixed(2)}). The gap is outside the wider seed span.`;
                  }
                  return "The median Fmax gap is outside the seed span.";
                })()}
              </p>
            )}
            {item.readings?.map((reading) => (
              <p key={reading.name} className="mb-2">
                {describeReading(reading, item.extension === "xtopo")}
              </p>
            ))}
            {item.encoding_warnings && item.encoding_warnings.length > 0 && (
              <ul className="mb-3 list-disc pl-5 text-amber-700 dark:text-amber-400">
                {item.encoding_warnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            )}
            {item.adopt?.kind === "repository" && item.adopt.url && (
              <p>
                Adopt: <a className="text-primary underline" href={item.adopt.url}>{item.adopt.url}</a>
              </p>
            )}
            {item.adopt?.kind === "author" && item.adopt.contact && (
              <p>Adopt: contact the author, {item.adopt.contact}.</p>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
