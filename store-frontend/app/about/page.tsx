import type { Metadata } from "next";
import Link from "next/link";
import {
  InfoPage,
  InfoSection,
  InfoUl,
  InfoC,
  InfoStrong,
} from "@/components/info-page";
import { CONTACT_EMAIL, LEGAL_EMAIL, SUPPORT_EMAIL } from "@/lib/site-contact";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About",
  description:
    "ExtenSilica checks custom RISC-V extensions and measures cycles, time and area on real RTL.",
};

export default function AboutPage() {
  return (
    <InfoPage
      title="About ExtenSilica"
      subtitle="The server checks a custom extension, then measures it on your code."
      updated="13 December 2026"
      current="/about"
    >
      <div className="space-y-10">
        <InfoSection id="mission" title="What the server does">
          <p>
            ExtenSilica runs a custom RISC-V extension on real RTL. You pick an
            extension, send C, and the server returns cycles, time and area.
          </p>
          <p>
            A package is listed only when that check passes. The RTL has to
            target the NEORV32 custom function unit and actually run. The server
            also requires a C header, <InfoC>xs_ref</InfoC> and <InfoC>xs_acc</InfoC>,
            and a manifest. It does not list a specification sheet that never ran.
          </p>
        </InfoSection>

        <InfoSection id="measure" title="What is measured">
          <p>
            The reference program and the extension run in the same binary, on
            the same SoC, with no cache. Time uses the median Fmax. The reference
            time uses the Fmax of the core without the CFU. Area is the ECP5
            result, including the LUT cost of the extension.
          </p>
          <p>
            Try it at{" "}
            <Link href="/try" className="text-primary underline">
              /try
            </Link>
            . The published measurements are on each extension page, under
            Checked on the server.
          </p>
        </InfoSection>

        <InfoSection id="operator" title="Who operates it">
          <p>
            The platform is operated by <InfoStrong>ExtenSilica</InfoStrong>.
            It is an independent project and is{" "}
            <InfoStrong>not affiliated with RISC-V International</InfoStrong>.
          </p>
          <p>
            Publishing is <InfoC>xsil new</InfoC>, then edit, then{" "}
            <InfoC>xsil publish</InfoC>. The path is on{" "}
            <Link href="/contributing" className="text-primary underline">
              Contributing
            </Link>
            . For the founder, see{" "}
            <Link href="/founder" className="text-primary underline">
              Founder
            </Link>
            .
          </p>
        </InfoSection>

        <InfoSection id="location" title="Where we are based">
          <p>
            <InfoStrong>São Paulo, Brazil</InfoStrong>
          </p>
        </InfoSection>

        <InfoSection id="contact" title="Contact">
          <InfoUl>
            <li>
              General inquiries:{" "}
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary underline">
                {CONTACT_EMAIL}
              </a>
            </li>
            <li>
              Legal and policy:{" "}
              <a href={`mailto:${LEGAL_EMAIL}`} className="text-primary underline">
                {LEGAL_EMAIL}
              </a>
            </li>
            <li>
              Account and support:{" "}
              <a href={`mailto:${SUPPORT_EMAIL}`} className="text-primary underline">
                {SUPPORT_EMAIL}
              </a>
            </li>
            <li>
              Code and issues:{" "}
              <a
                href="https://github.com/ExtenSilica"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary underline"
              >
                github.com/ExtenSilica
              </a>
            </li>
          </InfoUl>
        </InfoSection>
      </div>
    </InfoPage>
  );
}
