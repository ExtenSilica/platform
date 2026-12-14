import type { Metadata } from "next";
import Link from "next/link";
import { TryForm } from "./try-form";
import { TRY_EXTENSIONS, type TryExtension } from "@/lib/experiments";

const BLURBS: Record<TryExtension, string> = {
  xphasor:
    "Synchrophasor front-end instructions: a sliding DFT and the P-class reference filter.",
  xphasorh:
    "Harmonic phasor instructions: one-cycle sliding DFTs of three harmonic orders.",
  xsatlink: "Soft-decision frame-sync instructions for satellite telemetry.",
  xcrcind: "CRC-16/MODBUS and CRC-32 instructions for industrial protocols.",
};

export const metadata: Metadata = {
  title: "Try an extension",
  description:
    "Choose an extension, submit C, and keep a shareable link to the result.",
};

export default function TryPage({
  searchParams,
}: {
  searchParams?: { extension?: string };
}) {
  const requested = searchParams?.extension;
  const initial = (TRY_EXTENSIONS as readonly string[]).includes(requested ?? "")
    ? (requested as TryExtension)
    : "xphasor";

  return (
    <main className="container max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight">Try an extension</h1>
      <p className="mt-3 text-muted-foreground">
        The run happens on the server. A public experiment stays registered.
        A private experiment deletes the C source, the binaries, and the
        container after the run. The hash names the source that was registered.
        It does not prove that source ran. A later copy of the C with the same
        hash is that registered source. The C source and the inputs are
        each limited to 64 KiB. An account can submit 20 experiments and
        builds in an hour. An experiment has 600 seconds. The owner is the
        signed-in site account. That account is the one that can open a private
        result. On a public experiment the source stays, and any signed-in
        account can run it again. The owner cannot delete a public experiment.
      </p>
      <ul className="mt-4 space-y-1 text-sm text-muted-foreground">
        {TRY_EXTENSIONS.map((name) => (
          <li key={name}>
            <Link href={`/package/${name}`} className="font-medium text-primary hover:underline">
              {name}
            </Link>
            {" — "}
            {BLURBS[name]}
          </li>
        ))}
      </ul>
      <div className="mt-8">
        <TryForm initialExtension={initial} />
      </div>
    </main>
  );
}
