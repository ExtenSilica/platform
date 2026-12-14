import Link from "next/link";
import { CountryFlags } from "@/components/country-flags";
import type { ExtensionOffer } from "@/lib/extension-offer";

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-border bg-muted/40 px-2 py-0.5 text-[11px] font-medium text-foreground/80">
      {children}
    </span>
  );
}

export function OfferBody({
  offer,
  name,
  authorHref,
  size = "card",
}: {
  offer: ExtensionOffer;
  name: string;
  authorHref: string;
  size?: "card" | "page";
}) {
  const page = size === "page";
  return (
    <div className={page ? "max-w-3xl" : ""}>
      {page ? (
        <h1 className="text-3xl font-extrabold tracking-tight">
          {name}
          {offer.line && (
            <span className="ml-3 text-lg font-medium text-muted-foreground">{offer.line}</span>
          )}
        </h1>
      ) : (
        <p className="text-base font-bold">
          <Link href={`/package/${offer.slug}`} className="hover:underline">
            {name}
          </Link>
          {offer.line && (
            <span className="ml-2 text-sm font-medium text-muted-foreground">{offer.line}</span>
          )}
        </p>
      )}
      <p className={page ? "mt-3 text-4xl font-black tracking-tight text-riscv-accent" : "mt-3 text-3xl font-black tracking-tight text-riscv-accent"}>
        {offer.gainLabel}
      </p>
      {offer.sideGainLabel && (
        <p className="mt-1 text-sm text-muted-foreground">{offer.sideGainLabel}</p>
      )}
      <p className={page ? "mt-2 text-xl font-semibold tabular-nums" : "mt-1 text-base font-semibold tabular-nums"}>
        {offer.areaLabel}
      </p>
      <p className="mt-1 text-sm text-muted-foreground">{offer.tryLabel}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        <Badge>Measured on the server</Badge>
        {offer.openRtl && offer.license && <Badge>Open RTL · {offer.license}</Badge>}
        {offer.paperDoi && (
          <a
            href={`https://doi.org/${offer.paperDoi}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center rounded-full border border-border bg-muted/40 px-2 py-0.5 text-[11px] font-medium text-foreground/80 hover:border-riscv-accent/40"
          >
            Paper · DOI
          </a>
        )}
        {offer.noFrequencyLoss && <Badge>No significant frequency loss</Badge>}
      </div>
      <p className="mt-3 text-sm text-muted-foreground">{offer.reviewsLabel}</p>
      <p className="mt-1 flex items-center gap-2 text-sm">
        <Link href={authorHref} className="font-medium hover:underline">
          {offer.author}
        </Link>
        <CountryFlags codes={offer.countries} />
      </p>
      <Link
        href={`/try?extension=${encodeURIComponent(offer.slug)}`}
        className="mt-4 inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
      >
        Test on my code
      </Link>
    </div>
  );
}

function Bar({
  label,
  value,
  max,
  unit,
}: {
  label: string;
  value: number;
  max: number;
  unit: string;
}) {
  const width = max > 0 ? Math.max(4, Math.round((100 * value) / max)) : 0;
  return (
    <div className="grid grid-cols-[7.5rem_1fr_auto] items-center gap-3 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="h-3 overflow-hidden rounded-full bg-muted">
        <span className="block h-full rounded-full bg-riscv" style={{ width: `${width}%` }} />
      </span>
      <span className="tabular-nums">
        {value.toLocaleString("en-US")} {unit}
      </span>
    </div>
  );
}

export function ExtensionStory({
  offer,
  remeasure,
}: {
  offer: ExtensionOffer;
  remeasure: string | null;
}) {
  return (
    <div className="container max-w-6xl space-y-8 px-4 py-8">
      {offer.usage && (
        <p id="use" className="text-base">
          <span className="font-semibold tabular-nums">{offer.usage.before}</span>
          {" → "}
          <span className="font-semibold tabular-nums">{offer.usage.after}</span>
          {" of the core."}
          {offer.usage.note ? ` ${offer.usage.note}` : ""}
        </p>
      )}
      <div id="charts" className="grid gap-6 md:grid-cols-2">
        <div className="space-y-4 rounded-lg border bg-background p-4">
          {offer.timeBars.map((pair) => {
            const max = Math.max(pair.ref, pair.acc);
            return (
              <div key={pair.label} className="space-y-2">
                <p className="text-sm font-semibold">{pair.label}</p>
                <Bar label="Without" value={pair.ref} max={max} unit="µs" />
                <Bar label="With" value={pair.acc} max={max} unit="µs" />
              </div>
            );
          })}
        </div>
        <div className="space-y-4 rounded-lg border bg-background p-4">
          {offer.areaBars.map((pair) => {
            const max = Math.max(pair.without, pair.with);
            return (
              <div key={pair.label} className="space-y-2">
                <p className="text-sm font-semibold">{pair.label}</p>
                <Bar label="Without" value={pair.without} max={max} unit="LUT4" />
                <Bar label="With" value={pair.with} max={max} unit="LUT4" />
              </div>
            );
          })}
          <p className="text-sm text-muted-foreground">Energy: not measured.</p>
        </div>
      </div>
      <div id="history" className="space-y-2 text-sm text-muted-foreground">
        <p>No public experiments yet.</p>
        <p>
          {remeasure
            ? `Last weekly re-measurement: ${remeasure}.`
            : "No weekly re-measurements recorded yet."}
        </p>
      </div>
    </div>
  );
}
