"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  RegistryPackage,
  STANDARD_STATUS_INFO,
  PORT_STATUS_INFO,
} from "@/lib/types";
import { fetchPackages } from "@/lib/api";
import {
  hasStructuredFilters,
  parseSearchParams,
  searchParamsCacheKey,
  toListPackagesQuery,
  type ParsedSearchParams,
} from "@/lib/search-params";
import { PackageCard } from "@/components/package-card";
import {
  APPLICATION_AREAS,
  compareOffers,
  type ExtensionOffer,
} from "@/lib/extension-offer";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RefreshCcw, WifiOff, SlidersHorizontal } from "lucide-react";

export type SearchResultsProps = {
  initialPackages: RegistryPackage[];
  initialError: string | null;
  initialSearchKey: string;
  initialParsed: ParsedSearchParams;
  offers: Record<string, ExtensionOffer>;
};

function CardSkeleton() {
  return <div className="h-44 animate-pulse rounded-lg border bg-muted/40" />;
}

export function SearchResults({
  initialPackages,
  initialError,
  initialSearchKey,
  initialParsed,
  offers,
}: SearchResultsProps) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const spKey = searchParams.toString();

  const parsedFromUrl = useMemo(
    () => parseSearchParams(searchParams),
    [searchParams],
  );
  const currentSearchKey = searchParamsCacheKey(parsedFromUrl);

  const parsed =
    currentSearchKey === initialSearchKey ? initialParsed : parsedFromUrl;

  const {
    query,
    author,
    org,
    activeStatuses,
    activePortStatuses,
    sort,
    order,
  } = parsed;

  const [packages, setPackages] = useState<RegistryPackage[]>(initialPackages);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError);

  const load = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const data = await fetchPackages(toListPackagesQuery(parsedFromUrl));
      setPackages(data);
    } catch (err) {
      console.error(err);
      setError("Could not reach the registry. Is the backend running?");
    } finally {
      setLoading(false);
    }
  }, [parsedFromUrl]);

  useEffect(() => {
    if (currentSearchKey === initialSearchKey) {
      setPackages(initialPackages);
      setError(initialError);
      setLoading(false);
      return;
    }
    void load();
  }, [
    currentSearchKey,
    initialSearchKey,
    initialPackages,
    initialError,
    load,
  ]);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const params = new URLSearchParams();
    const q = String(fd.get("q") ?? "").trim();
    const au = String(fd.get("author") ?? "").trim();
    const og = String(fd.get("org") ?? "").trim().replace(/^@+/, "");
    const st = String(fd.get("sort") ?? "created").trim();
    const ord = String(fd.get("order") ?? "desc").trim();

    if (q) params.set("q", q);
    if (au) params.set("author", au);
    if (og) params.set("org", og);
    if (activeStatuses.length) {
      params.set("standardStatus", activeStatuses.join(","));
    }
    if (activePortStatuses.length) {
      params.set("portStatus", activePortStatuses.join(","));
    }
    if (st === "downloads" || st === "created") params.set("sort", st);
    if (ord === "asc" || ord === "desc") params.set("order", ord);
    for (const key of ["rank", "field", "license", "core"]) {
      const current = searchParams.get(key);
      if (current) params.set(key, current);
    }

    router.replace(`/search?${params.toString()}`);
  }

  const structuredFilters = hasStructuredFilters(parsed);
  const rankParam = searchParams.get("rank");
  const rank = rankParam === "area" || rankParam === "experiments" ? rankParam : "gain";
  const field = searchParams.get("field") ?? "";
  const license = searchParams.get("license") ?? "";
  const core = searchParams.get("core") ?? "";

  function setRankFilter(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    router.replace(`/search?${params.toString()}`);
  }

  const licenses = Array.from(
    new Set(
      packages.flatMap((pkg) => {
        const value = offers[pkg.slug]?.license ?? pkg.license ?? "";
        return value ? [value] : [];
      }),
    ),
  ).sort();
  const cores = Array.from(
    new Set(packages.map((pkg) => offers[pkg.slug]?.core).filter((value): value is string => Boolean(value))),
  ).sort();

  const listed = packages
    .filter((pkg) => {
      const offer = offers[pkg.slug];
      if (field && offer?.area !== field) return false;
      if (license && (offer?.license ?? pkg.license) !== license) return false;
      if (core && offer?.core !== core) return false;
      return true;
    })
    .sort((a, b) => compareOffers(rank, offers[a.slug], offers[b.slug]));

  return (
    <div className="container max-w-6xl px-4 py-10">
      <form
        key={spKey}
        onSubmit={handleSubmit}
        className="mb-8 space-y-4 rounded-lg border border-border/70 bg-muted/15 p-4 shadow-sm"
      >
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-[200px] flex-1 space-y-1.5">
            <Label htmlFor="registry-q" className="text-xs">
              Keywords
            </Label>
            <Input
              id="registry-q"
              name="q"
              placeholder="Name, description, keywords, slug, author…"
              defaultValue={query}
              className="h-9"
            />
          </div>
          <Button type="submit" size="sm" className="h-9 shrink-0">
            Search
          </Button>
        </div>

        <details className="group rounded-md border border-border/50 bg-background/60 p-3">
          <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-medium text-foreground">
            <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
            Filters &amp; sort
            <span className="ml-auto text-xs font-normal text-muted-foreground group-open:hidden">
              Author and organization
            </span>
          </summary>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="registry-author" className="text-xs">
                Author contains
              </Label>
              <Input
                id="registry-author"
                name="author"
                placeholder="e.g. ACME Corp"
                defaultValue={author}
                className="h-9"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="registry-org" className="text-xs">
                Organization
              </Label>
              <Input
                id="registry-org"
                name="org"
                placeholder="slug without @"
                defaultValue={org}
                className="h-9 font-mono text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="registry-sort" className="text-xs">
                Sort by
              </Label>
              <div className="flex gap-2">
                <select
                  id="registry-sort"
                  name="sort"
                  defaultValue={sort}
                  className="flex h-9 min-w-0 flex-1 rounded-md border border-input bg-background px-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="created">Date published</option>
                </select>
                <select
                  name="order"
                  defaultValue={order}
                  className="h-9 w-[110px] shrink-0 rounded-md border border-input bg-background px-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="desc">High → low</option>
                  <option value="asc">Low → high</option>
                </select>
              </div>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button type="submit" size="sm">
              Apply filters
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => router.replace("/search")}
            >
              Reset
            </Button>
          </div>
        </details>
      </form>

      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold">
          {query || structuredFilters ? (
            <>
              {query ? (
                <>
                  Results for{" "}
                  <span className="text-primary">&ldquo;{query}&rdquo;</span>
                </>
              ) : (
                <span>Registry</span>
              )}
              {structuredFilters && (
                <span className="mt-1 block text-sm font-normal text-muted-foreground">
                  {[
                    author && `Author: ${author}`,
                    org && `Org: @${org}`,
                    activeStatuses.length &&
                      `Status: ${activeStatuses.map((s) => STANDARD_STATUS_INFO[s].label).join(", ")}`,
                    activePortStatuses.length &&
                      `Provenance: ${activePortStatuses.map((s) => PORT_STATUS_INFO[s].short).join(", ")}`,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              )}
            </>
          ) : (
            "Registry"
          )}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Sort by gain, area, or experiments. Filter by application, license, and core.
          </p>
        </div>
        {!loading && !error && (
          <p className="shrink-0 text-sm text-muted-foreground">
            {listed.length} Extension{listed.length !== 1 ? "s" : ""}
          </p>
        )}
      </div>

      {!loading && !error && (
        <div className="mb-6 flex flex-wrap gap-3">
          <label className="space-y-1 text-xs text-muted-foreground">
            Sort
            <select
              value={rank}
              onChange={(event) => setRankFilter("rank", event.target.value === "gain" ? "" : event.target.value)}
              className="mt-1 flex h-9 w-full min-w-[11rem] rounded-md border border-input bg-background px-2 text-sm text-foreground"
            >
              <option value="gain">Highest gain</option>
              <option value="area">Lowest area cost</option>
              <option value="experiments">Most experiments</option>
            </select>
          </label>
          <label className="space-y-1 text-xs text-muted-foreground">
            Application
            <select
              value={field}
              onChange={(event) => setRankFilter("field", event.target.value)}
              className="mt-1 flex h-9 w-full min-w-[11rem] rounded-md border border-input bg-background px-2 text-sm text-foreground"
            >
              <option value="">All areas</option>
              {APPLICATION_AREAS.map((area) => (
                <option key={area} value={area}>{area}</option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-xs text-muted-foreground">
            License
            <select
              value={license}
              onChange={(event) => setRankFilter("license", event.target.value)}
              className="mt-1 flex h-9 w-full min-w-[11rem] rounded-md border border-input bg-background px-2 text-sm text-foreground"
            >
              <option value="">All licenses</option>
              {licenses.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-xs text-muted-foreground">
            Core
            <select
              value={core}
              onChange={(event) => setRankFilter("core", event.target.value)}
              className="mt-1 flex h-9 w-full min-w-[11rem] rounded-md border border-input bg-background px-2 text-sm text-foreground"
            >
              <option value="">All cores</option>
              {cores.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </label>
        </div>
      )}

      {error ? (
        <Alert variant="destructive" className="max-w-xl">
          <WifiOff className="h-4 w-4" />
          <AlertTitle>Connection error</AlertTitle>
          <AlertDescription className="mt-2 space-y-3">
            <p>{error}</p>
            <Button variant="secondary" size="sm" onClick={load} className="gap-2">
              <RefreshCcw className="h-4 w-4" />
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      ) : loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 9 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : listed.length === 0 ? (
        <div className="rounded-lg border border-dashed bg-muted/20 py-20 text-center">
          <p className="font-medium text-foreground">No Extensions found</p>
          {query || structuredFilters || field || license || core ? (
            <p className="mt-2 text-sm text-muted-foreground">
              Try different keywords or filters, or{" "}
              <button
                type="button"
                onClick={() => router.replace("/search")}
                className="underline hover:text-foreground"
              >
                browse all Extensions
              </button>
            </p>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">
              No Extensions have been published yet.
            </p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {listed.map((pkg) => (
            <PackageCard key={pkg.id} pkg={pkg} offer={offers[pkg.slug]} />
          ))}
        </div>
      )}
    </div>
  );
}
