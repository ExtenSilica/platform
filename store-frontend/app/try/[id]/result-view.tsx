"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { EXPERIMENT_API, type ExperimentView } from "@/lib/experiments";

async function load(id: string, token: string | null) {
  const response = await fetch(`${EXPERIMENT_API}/experiments/${id}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    cache: "no-store",
  });
  const body = (await response.json()) as ExperimentView & { error?: string };
  return { ok: response.ok, body };
}

export function ResultView({ id }: { id: string }) {
  const { token, isLoading } = useAuth();
  const [view, setView] = useState<ExperimentView | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const link = `https://extensilica.com/try/${id}`;

  useEffect(() => {
    if (isLoading) return;
    let stop = false;

    async function poll() {
      try {
        const { ok, body } = await load(id, token);
        if (stop) return;
        if (!ok) {
          setError(body.error ?? "This experiment is private or unknown.");
          setView(null);
          return;
        }
        setError("");
        setView(body);
        if (body.status === "queued" || body.status === "running") {
          window.setTimeout(poll, 400);
        }
      } catch {
        if (!stop) setError("The experiment service is not reachable.");
      }
    }

    void poll();
    return () => {
      stop = true;
    };
  }, [id, token, isLoading]);

  async function copyLink() {
    await navigator.clipboard.writeText(`https://extensilica.com/try/${id}`);
    setCopied(true);
  }

  async function rerun() {
    const response = await fetch(`${EXPERIMENT_API}/experiments/${id}/rerun`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: "{}",
    });
    const body = (await response.json()) as ExperimentView & { error?: string };
    if (!response.ok) {
      setError(body.error ?? "This experiment cannot be run again.");
      return;
    }
    window.location.assign(`/try/${body.id}`);
  }

  return (
    <div className="space-y-6">
      {!isLoading && !token ? (
        <p className="text-sm">
          <Link href="/login" className="font-medium text-primary hover:underline">
            Sign in
          </Link>
          {" "}to open a private experiment. A public experiment loads without an account.
        </p>
      ) : null}

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      {view ? (
        <div className="space-y-4 text-sm">
          <dl className="grid grid-cols-[8rem_1fr] gap-y-2">
            <dt className="text-muted-foreground">Status</dt>
            <dd>{view.status}</dd>
            <dt className="text-muted-foreground">Extension</dt>
            <dd>{view.extension}</dd>
            <dt className="text-muted-foreground">Queue</dt>
            <dd>{view.queue}</dd>
            <dt className="text-muted-foreground">Mode</dt>
            <dd>{view.mode}</dd>
            <dt className="text-muted-foreground">Wall time</dt>
            <dd>{view.wall_seconds == null ? "—" : `${view.wall_seconds} s`}</dd>
            <dt className="text-muted-foreground">SHA-256</dt>
            <dd className="break-all font-mono text-xs">{view.sha256}</dd>
          </dl>
          <p className="text-muted-foreground">{view.hash_note}</p>
          {view.source ? (
            <pre className="overflow-auto rounded-md border bg-muted/40 p-3 font-mono text-xs">{view.source}</pre>
          ) : null}
          {view.error ? <p className="text-destructive">{view.error}</p> : null}
          <div className="flex flex-wrap gap-3">
            <Button type="button" variant="outline" onClick={copyLink}>
              {copied ? "Copied" : "Copy link"}
            </Button>
            {view.mode === "public" && view.status === "done" ? (
              <Button type="button" variant="outline" onClick={rerun}>
                Run again
              </Button>
            ) : null}
          </div>
          <p className="break-all font-mono text-xs text-muted-foreground">{link}</p>
        </div>
      ) : null}
    </div>
  );
}
