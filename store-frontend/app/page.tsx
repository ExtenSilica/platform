import { Suspense } from "react";
import { HomeIndex } from "@/components/home-index";
import { formatMeasurement } from "@/components/card-measurement";
import { fetchPackages } from "@/lib/api";
import { pickDiverseHomePackages } from "@/lib/home-packages";
import type { RegistryPackage } from "@/lib/types";

export const dynamic = "force-dynamic";

const EXPERIMENT_API =
  process.env.NEXT_PUBLIC_EXPERIMENT_API ?? "https://api.extensilica.com";

async function measurementFor(slug: string): Promise<string> {
  try {
    const response = await fetch(`${EXPERIMENT_API}/publications/${slug}`, {
      cache: "no-store",
    });
    if (!response.ok) return "Measured on RTL";
    return formatMeasurement(await response.json()) ?? "Measured on RTL";
  } catch {
    return "Measured on RTL";
  }
}

async function loadHome(): Promise<{
  packages: RegistryPackage[];
  measurements: Record<string, string>;
}> {
  try {
    const catalog = await fetchPackages({ limit: 80, sort: "created", order: "desc" });
    const packages = pickDiverseHomePackages(catalog, 6);
    const pairs = await Promise.all(
      packages.map(async (pkg) => [pkg.slug, await measurementFor(pkg.slug)] as const),
    );
    return { packages, measurements: Object.fromEntries(pairs) };
  } catch {
    return { packages: [], measurements: {} };
  }
}

export default async function HomePage() {
  const { packages, measurements } = await loadHome();
  return (
    <Suspense
      fallback={
        <div className="container max-w-6xl px-4 py-16 text-muted-foreground">
          Loading…
        </div>
      }
    >
      <HomeIndex initialPackages={packages} measurements={measurements} />
    </Suspense>
  );
}
