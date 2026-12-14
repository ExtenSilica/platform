import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage, InfoSection, InfoC } from "@/components/info-page";

export const metadata: Metadata = {
  title: "New package",
  description: "Start a custom extension with xsil new. The web assistant is retired.",
};

export default function WizardPage() {
  return (
    <InfoPage
      title="Start a package with xsil new"
      subtitle="The web assistant wrote the old skeleton. It is no longer the way to publish."
      updated="13 December 2026"
      current="/wizard"
    >
      <InfoSection id="cli" title="The command">
        <pre className="overflow-x-auto rounded-md border bg-muted/50 p-4 font-mono text-sm">
          cargo install xsil{"\n"}
          xsil new &lt;name&gt;
        </pre>
        <p>
          Edit the RTL, the header and <InfoC>xs_ref</InfoC> / <InfoC>xs_acc</InfoC>,
          then <InfoC>xsil login &amp;&amp; xsil publish</InfoC>. The server lists
          the package only if that gate passes. The full path is on{" "}
          <Link href="/contributing" className="text-primary underline">
            Contributing
          </Link>
          .
        </p>
      </InfoSection>
    </InfoPage>
  );
}
