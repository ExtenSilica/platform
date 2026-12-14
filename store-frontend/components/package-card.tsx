import Link from "next/link";
import { RegistryPackage } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { AlertTriangle } from "lucide-react";
import { OfferBody } from "@/components/extension-offer";
import type { ExtensionOffer } from "@/lib/extension-offer";

export function PackageCard({
  pkg,
  offer,
}: {
  pkg: RegistryPackage;
  offer?: ExtensionOffer | null;
}) {
  const authorHref = pkg.org ? `/orgs/${pkg.org.slug}` : `/users/${pkg.author}`;

  return (
    <Card className={`flex h-full flex-col border-border/80 shadow-sm ${pkg.isDeprecated ? "opacity-75" : ""}`}>
      {pkg.isDeprecated && (
        <div className="flex items-center gap-1.5 rounded-t-lg border-b border-amber-200 bg-amber-50 px-3 py-1.5 dark:border-amber-800 dark:bg-amber-950/40">
          <AlertTriangle className="h-3 w-3 shrink-0 text-amber-600 dark:text-amber-400" />
          <span className="text-[11px] font-medium text-amber-700 dark:text-amber-300">
            deprecated
          </span>
        </div>
      )}
      <CardContent className="flex flex-1 flex-col p-5">
        {offer ? (
          <OfferBody offer={offer} name={pkg.name} authorHref={authorHref} />
        ) : (
          <div>
            <p className="text-base font-bold">
              <Link href={`/package/${pkg.slug}`} className="hover:underline">{pkg.name}</Link>
            </p>
            <p className="mt-3 text-sm text-muted-foreground">Not measured.</p>
            <Link
              href={`/try?extension=${encodeURIComponent(pkg.slug)}`}
              className="mt-4 inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Test on my code
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
