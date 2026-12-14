import type { Metadata } from "next";
import { CountryFlags } from "@/components/country-flags";
import { fetchPackages } from "@/lib/api";
import { rankCountries } from "@/lib/countries";
import { loadOffers } from "@/lib/extension-offer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Countries",
  description:
    "Published, measured extensions ranked by the country of affiliation the authors declared.",
};

export default async function CountriesPage() {
  let ranks: ReturnType<typeof rankCountries> = [];
  let failed = false;
  try {
    const packages = await fetchPackages({ limit: 500, sort: "created", order: "desc" });
    const offers = await loadOffers(packages.map((pkg) => pkg.slug));
    ranks = rankCountries(Object.values(offers));
  } catch (err) {
    console.error("[countries/page]", err);
    failed = true;
  }

  return (
    <div className="container max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">Countries</h1>
      <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
        Published, measured extensions, by the country of affiliation the authors
        declared. Each country on an extension receives one credit. Only listed
        extensions are counted.
      </p>
      {failed ? (
        <p className="mt-8 text-sm text-muted-foreground">Could not reach the registry.</p>
      ) : ranks.length === 0 ? (
        <p className="mt-8 text-sm text-muted-foreground">No declared countries yet.</p>
      ) : (
        <table className="mt-8 w-full text-sm">
          <thead>
            <tr className="border-b text-left text-xs uppercase tracking-wider text-muted-foreground">
              <th className="py-2 font-semibold">Country</th>
              <th className="py-2 text-right font-semibold">Extensions</th>
            </tr>
          </thead>
          <tbody>
            {ranks.map((row) => (
              <tr key={row.code} className="border-b border-border/60">
                <td className="py-3">
                  <span className="inline-flex items-center gap-2">
                    <CountryFlags codes={[row.code]} />
                    <span className="font-medium">{row.name}</span>
                  </span>
                </td>
                <td className="py-3 text-right tabular-nums">{row.extensions}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
