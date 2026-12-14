"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CircuitBoard,
  Cpu,
  FileCode,
  Package,
  RefreshCcw,
  ScrollText,
  Terminal,
  WifiOff,
} from "lucide-react";

import { fetchPackages } from "@/lib/api";
import { type RegistryPackage } from "@/lib/types";
import { pickDiverseHomePackages } from "@/lib/home-packages";
import { PackageCard } from "@/components/package-card";
import { compareOffers, type ExtensionOffer } from "@/lib/extension-offer";
import { HeroTerminal } from "@/components/hero-terminal";
import { HowItWorks } from "@/components/how-it-works";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  CircuitBackground,
  ChipDie,
  HexOverlay,
  PipelineBackground,
} from "@/components/circuit-bg";

const PACKAGE_CONTENTS = [
  {
    icon: Cpu,
    title: "RTL on the NEORV32 CFU",
    description:
      "The extension is VHDL for the NEORV32 custom function unit. The server refuses a package that does not include it.",
  },
  {
    icon: FileCode,
    title: "C header",
    description:
      "A header the program can include, so the custom instructions are called from C.",
  },
  {
    icon: ScrollText,
    title: "xs_ref and xs_acc",
    description:
      "The reference program and the accelerated program. Both run in the same binary.",
  },
  {
    icon: Package,
    title: "Manifest",
    description:
      "Name, version, license, and repository. The server checks the archive, then measures cycles, time and area.",
  },
] as const;

function CardSkeleton() {
  return <div className="h-44 animate-pulse rounded-lg border border-border/60 bg-muted/40 shadow-sm" />;
}

export function HomeIndex({
  initialPackages,
  offers,
}: {
  initialPackages: RegistryPackage[];
  offers: Record<string, ExtensionOffer>;
}) {
  const heroRef = useRef<HTMLElement>(null);
  const [heroParallaxPx, setHeroParallaxPx] = useState(0);
  const [packages, setPackages] = useState<RegistryPackage[]>(initialPackages);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setError(null);
    try {
      const catalog = await fetchPackages({ limit: 80, sort: "created", order: "desc" });
      setPackages(pickDiverseHomePackages(catalog, 6));
    } catch (err) {
      console.error(err);
      setError("Could not reach the registry. Is the backend running?");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const hero = heroRef.current;
        if (!hero) return;
        const rect = hero.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight) return;
        setHeroParallaxPx(Math.max(-16, Math.min(16, Math.round(rect.top * 0.032))));
      });
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div>
      <section
        ref={heroRef}
        className="relative overflow-hidden border-b bg-gradient-to-b from-brand/30 via-brand/25 to-brand/20 px-4 py-16 text-center dark:from-[hsl(222_26%_11%)] dark:via-[hsl(222_28%_8%)] dark:to-[hsl(222_30%_6%)] sm:py-20"
      >
        <div
          className="pointer-events-none absolute inset-0 will-change-transform"
          style={{ transform: `translate3d(0, ${heroParallaxPx}px, 0)` }}
        >
          <PipelineBackground className="absolute inset-0 h-full w-full" />
          <HexOverlay variant="hero" className="absolute inset-0 text-foreground" />
        </div>
        <div
          className="pointer-events-none absolute inset-0 will-change-transform"
          style={{ transform: `translate3d(0, ${Math.round(heroParallaxPx * 0.55)}px, 0)` }}
        >
          <ChipDie className="absolute -left-12 top-12 h-48 w-48 text-riscv opacity-60 sm:left-4 sm:h-56 sm:w-56" />
          <ChipDie className="absolute -right-12 bottom-12 h-40 w-40 rotate-12 text-brand-foreground opacity-40 sm:right-8 sm:h-48 sm:w-48" />
        </div>

        <div className="relative mx-auto max-w-3xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-riscv/30 bg-riscv/10 px-3.5 py-1 text-xs font-medium text-riscv">
            <span className="font-mono">.xsil</span>
            <span className="text-riscv/40">|</span>
            <span>open format</span>
            <span className="text-riscv/40">|</span>
            <Cpu className="h-3 w-3 text-riscv-accent" />
            <span className="text-riscv-accent">RISC-V</span>
          </div>

          <h1 className="text-4xl font-black tracking-tight text-foreground sm:text-5xl">
            Test RISC-V custom extensions on your own code.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
            Pick an extension, send your C, get cycles, time and area measured on real RTL.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/try"
              className="inline-flex h-11 items-center justify-center rounded-md border border-transparent bg-riscv px-5 text-sm font-medium text-white transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-riscv-accent/50 hover:bg-riscv-light hover:shadow-[0_10px_28px_-6px_hsl(var(--riscv-accent)/0.35)]"
            >
              Try an extension
            </Link>
            <Link
              href="/contributing"
              className="inline-flex h-11 items-center justify-center rounded-md border bg-background px-5 text-sm font-medium text-foreground transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-riscv-accent/40"
            >
              Publish yours
            </Link>
          </div>

          <div className="mx-auto mt-10 max-w-xl">
            <p className="mb-3 text-base font-semibold text-foreground">
              Measure from your terminal.
            </p>
            <HeroTerminal />
            <p className="mt-3 text-sm text-muted-foreground">
              The{" "}
              <a
                href="https://crates.io/crates/xsil"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-riscv-accent underline-offset-4 hover:underline"
              >
                xsil CLI
              </a>{" "}
              is open source and available on crates.io.
            </p>
          </div>
        </div>
      </section>

      <HowItWorks />

      <section className="relative overflow-hidden border-b px-4 py-14">
        <CircuitBackground className="absolute inset-0 text-muted-foreground" />
        <HexOverlay className="absolute inset-0 text-foreground" />
        <div className="relative container max-w-6xl">
          <div className="mb-8 flex items-center justify-center gap-2">
            <CircuitBoard className="h-4 w-4 text-riscv" />
            <h2 className="text-center text-sm font-semibold uppercase text-brand-foreground">
              Inside a .xsil package
            </h2>
            <CircuitBoard className="h-4 w-4 text-riscv" />
          </div>
          <p className="mx-auto mb-8 max-w-2xl text-center text-sm text-muted-foreground">
            A package has to carry these. The server checks them, then measures the extension.
          </p>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PACKAGE_CONTENTS.map(({ icon: Icon, title, description }) => {
              return (
                <div
                  key={title}
                  className="group relative rounded-lg border border-riscv/10 bg-background p-5 shadow-sm transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-riscv-accent/35 hover:shadow-[0_10px_28px_-8px_hsl(var(--riscv-accent)/0.1)]"
                >
                  <div className="absolute -top-px left-6 right-6 h-px bg-gradient-to-r from-transparent via-riscv/30 to-transparent" />
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-md border border-riscv/25 bg-riscv/[0.07] text-riscv">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-semibold text-foreground">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-b bg-riscv px-4 py-3">
        <div className="container max-w-6xl">
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 font-mono text-[11px] font-medium text-white/75">
            <span className="flex items-center gap-1.5"><Cpu className="h-3 w-3" /> NEORV32</span>
            <span className="text-white/30">·</span>
            <span>CFU</span>
            <span className="text-white/30">·</span>
            <span>RV32IMC</span>
            <span className="text-white/30">·</span>
            <span>Verilator</span>
            <span className="text-white/30">·</span>
            <span>ECP5</span>
          </div>
        </div>
      </section>

      <section className="px-4 py-14" id="explore">
        <div className="container max-w-6xl">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-brand-foreground">Measured</p>
              <h2 className="mt-1 text-2xl font-bold">Extensions</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Highest gain first.
              </p>
            </div>
            <Link href="/search" className="inline-flex items-center gap-1 text-sm font-medium text-riscv hover:text-riscv-accent">
              Browse registry <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {error ? (
            <Alert variant="destructive" className="max-w-xl">
              <WifiOff className="h-4 w-4" />
              <AlertTitle>Connection error</AlertTitle>
              <AlertDescription className="mt-2 space-y-3">
                <p>{error}</p>
                <Button variant="secondary" size="sm" onClick={loadData} className="gap-2">
                  <RefreshCcw className="h-4 w-4" /> Retry
                </Button>
              </AlertDescription>
            </Alert>
          ) : loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => <CardSkeleton key={index} />)}
            </div>
          ) : packages.length === 0 ? (
            <div className="rounded-lg border border-dashed border-riscv-accent/25 bg-riscv/[0.02] py-16 text-center">
              <Package className="mx-auto mb-3 h-8 w-8 text-riscv/30" />
              <p className="font-medium text-muted-foreground">No extensions published yet.</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Publish the first package with{" "}
                <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">xsil publish</code>
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {[...packages]
                .sort((a, b) => compareOffers("gain", offers[a.slug], offers[b.slug]))
                .map((pkg) => (
                <PackageCard
                  key={pkg.id}
                  pkg={pkg}
                  offer={offers[pkg.slug]}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="relative border-t bg-brand/30 px-4 py-14 text-center">
        <HexOverlay className="absolute inset-0 text-foreground" />
        <div className="relative mx-auto max-w-2xl">
          <h2 className="text-2xl font-bold">Publish an extension</h2>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
            The package is listed only if it passes the server gate: the RTL, the header, the example, then cycles, time and area.
          </p>
          <div className="mt-6 inline-flex flex-col gap-1.5 rounded-lg border border-border/80 bg-[hsl(222_30%_8%)] px-5 py-3 text-left font-mono text-sm text-gray-200 shadow-lg dark:bg-[hsl(222_40%_6%)]">
            <p><span className="select-none text-green-400/70">$ </span><span className="text-amber-200/95">cargo install xsil</span></p>
            <p><span className="select-none text-green-400/70">$ </span><span>xsil new &lt;name&gt;</span></p>
            <p><span className="select-none text-green-400/70">$ </span><span>xsil login &amp;&amp; xsil publish</span></p>
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-4 text-sm">
            <Link href="/contributing" className="inline-flex items-center gap-1.5 font-semibold text-riscv-accent hover:underline">
              <Terminal className="h-4 w-4" /> Contributing guide
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
