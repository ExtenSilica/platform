import type { Metadata } from "next";
import Link from "next/link";
import {
  InfoPage,
  InfoSection,
  InfoUl,
  InfoC,
  InfoStrong,
} from "@/components/info-page";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contributing",
  description:
    "How to publish a custom RISC-V extension that the server can check and measure.",
};

export default function ContributingPage() {
  return (
    <InfoPage
      title="Contributing"
      subtitle="A package is listed only after the server measures it."
      updated="13 December 2026"
      current="/contributing"
    >
      <div className="space-y-10">
        <InfoSection id="package" title="What the package must contain">
          <p>
            <InfoC>xsil new &lt;name&gt;</InfoC> writes a skeleton for the
            NEORV32 custom function unit. Before you publish, the package needs:
          </p>
          <InfoUl>
            <li>ISA <InfoC>rv32imc_zicsr_zifencei</InfoC>, with the CFU enabled</li>
            <li>RTL for that CFU, in VHDL and in Verilog</li>
            <li>A C header the program can include</li>
            <li>
              <InfoC>xs_ref</InfoC> and <InfoC>xs_acc</InfoC> in the standard shape,
              plus the test inputs
            </li>
            <li>A manifest: name, version, license, and how to adopt the work</li>
          </InfoUl>
          <p>
            The unchanged skeleton is meant to pass the gate. You then replace
            the RTL and the programs with your extension.
          </p>
        </InfoSection>

        <InfoSection id="publish" title="Publish">
          <pre className="overflow-x-auto rounded-md border bg-muted/50 p-4 font-mono text-sm">
            cargo install xsil{"\n"}
            xsil new &lt;name&gt;{"\n"}
            xsil login &amp;&amp; xsil publish
          </pre>
          <p>
            Edit the skeleton between <InfoC>xsil new</InfoC> and{" "}
            <InfoC>xsil publish</InfoC>. There is no web assistant for the
            package. The command is the path.
          </p>
        </InfoSection>

        <InfoSection id="gate" title="What the gate checks">
          <p>
            The server checks the manifest, the license, the hashes, the RTL,
            the header and the example. It then builds the model in Verilator,
            synthesizes the lean SoC for an ECP5, and runs the standard program.
            A package that fails any of those steps is not listed.
          </p>
          <p>
            What is listed today is level A: one measured publication on the
            NEORV32, with cycles, time and area. Level B is that check on
            CV32E40P and CHERIoT-Ibex. Level C is that check on Rocket with RoCC,
            Snitch, and XuanTie. Nothing is listed at B or C yet. A package that
            does not pass is out.
          </p>
        </InfoSection>

        <InfoSection id="adopt" title="How someone adopts it">
          <p>
            Say how to take the extension. A public repository is the usual
            pointer. A contact address is enough when the source is not public.
            The license has to be in the manifest. The extension page shows
            that repository, or the contact, next to the measurement.
          </p>
        </InfoSection>

        <InfoSection id="try" title="Let people run their own C">
          <p>
            After the package is listed, anyone with an account can run their
            own C on it at{" "}
            <Link href="/try" className="text-primary underline">
              /try
            </Link>
            .
          </p>
        </InfoSection>

        <InfoSection id="platform" title="Platform code">
          <p>
            The registry, the API and the CLI are in the{" "}
            <a
              href="https://github.com/ExtenSilica"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline"
            >
              ExtenSilica GitHub organization
            </a>
            . Changes to the platform repository need the{" "}
            <InfoStrong>Individual Contributor License Agreement</InfoStrong> and
            are under Apache-2.0. See{" "}
            <a
              href="https://github.com/ExtenSilica/platform/blob/main/docs/CLA.md"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline"
            >
              docs/CLA.md
            </a>
            .
          </p>
          <p>
            Report a security issue through the contact path in the{" "}
            <Link href="/legal/terms" className="text-primary underline">
              Terms
            </Link>
            . Do not open a public issue for an undisclosed vulnerability.
          </p>
        </InfoSection>
      </div>
    </InfoPage>
  );
}
