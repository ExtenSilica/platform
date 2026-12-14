"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import {
  EXPERIMENT_API,
  TRY_EXTENSIONS,
  type ExperimentView,
  type TryExtension,
} from "@/lib/experiments";

const SAMPLE = `void xs_acc(const unsigned char *in, unsigned long n, unsigned char *out) {
  if (n > 0) out[0] = in[0];
}
`;

export function TryForm({ initialExtension = "xphasor" }: { initialExtension?: TryExtension }) {
  const router = useRouter();
  const { token, isLoading } = useAuth();
  const [extension, setExtension] = useState<TryExtension>(initialExtension);

  useEffect(() => {
    if ((TRY_EXTENSIONS as readonly string[]).includes(initialExtension)) {
      setExtension(initialExtension);
    }
  }, [initialExtension]);
  const [source, setSource] = useState(SAMPLE);
  const [mode, setMode] = useState<"public" | "private">("public");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (!token) {
      setError("Sign in. The owner of an experiment is the site account.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch(`${EXPERIMENT_API}/experiments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ extension, source, mode }),
      });
      const body = (await response.json()) as ExperimentView & {
        error?: string;
        refusals?: string[];
      };
      if (!response.ok) {
        const extra = body.refusals?.length ? `\n${body.refusals.join("\n")}` : "";
        setError(`${body.error ?? "The experiment was refused."}${extra}`);
        return;
      }
      router.push(`/try/${body.id}`);
    } catch {
      setError("The experiment service is not reachable.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <label className="block space-y-2 text-sm">
        <span className="font-medium">Extension</span>
        <select
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          value={extension}
          onChange={(event) => setExtension(event.target.value as TryExtension)}
        >
          {TRY_EXTENSIONS.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </label>

      <label className="block space-y-2 text-sm">
        <span className="font-medium">C source</span>
        <textarea
          className="min-h-48 w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-sm"
          value={source}
          onChange={(event) => setSource(event.target.value)}
          spellCheck={false}
          required
        />
      </label>

      <fieldset className="space-y-2 text-sm">
        <legend className="font-medium">Mode</legend>
        <label className="flex items-center gap-2">
          <input
            type="radio"
            name="mode"
            checked={mode === "public"}
            onChange={() => setMode("public")}
          />
          Public. The source, the inputs, and the result stay registered. Anyone can run it again.
        </label>
        <label className="flex items-center gap-2">
          <input
            type="radio"
            name="mode"
            checked={mode === "private"}
            onChange={() => setMode("private")}
          />
          Private. The source is deleted after the run. This account keeps the numbers, the tool versions, and the hash.
        </label>
      </fieldset>

      {!isLoading && !token ? (
        <p className="text-sm">
          <Link href="/login" className="font-medium text-primary hover:underline">
            Sign in
          </Link>
          . The owner of a private experiment is this account, from the same token as xsil login.
        </p>
      ) : null}

      {error ? (
        <pre className="whitespace-pre-wrap rounded-md border border-destructive/40 bg-destructive/5 px-3 py-2 text-sm text-destructive">
          {error}
        </pre>
      ) : null}

      <Button type="submit" disabled={busy || isLoading || !token}>
        {busy ? "Submitting…" : "Run experiment"}
      </Button>
    </form>
  );
}
