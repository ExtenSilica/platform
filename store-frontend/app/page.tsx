import { Suspense } from "react";
import { HomeIndex } from "@/components/home-index";
import { fetchPackages } from "@/lib/api";
import { loadOffers, type ExtensionOffer } from "@/lib/extension-offer";
import { applyTryTimes } from "@/lib/live-measurements";
import { pickDiverseHomePackages } from "@/lib/home-packages";
import type { RegistryPackage } from "@/lib/types";

export const dynamic = "force-dynamic";

async function loadHome(): Promise<{
  packages: RegistryPackage[];
  offers: Record<string, ExtensionOffer>;
}> {
  try {
    const catalog = await fetchPackages({ limit: 80, sort: "created", order: "desc" });
    const packages = pickDiverseHomePackages(catalog, 6);
    const offers = applyTryTimes(await loadOffers(packages.map((pkg) => pkg.slug)));
    return { packages, offers };
  } catch {
    return { packages: [], offers: {} };
  }
}

export default async function HomePage() {
  const { packages, offers } = await loadHome();
  return (
    <Suspense
      fallback={
        <div className="container max-w-6xl px-4 py-16 text-muted-foreground">
          Loading…
        </div>
      }
    >
      <HomeIndex initialPackages={packages} offers={offers} />
    </Suspense>
  );
}
