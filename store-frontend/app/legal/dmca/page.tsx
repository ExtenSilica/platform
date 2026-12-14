import type { Metadata } from "next";
import { LegalPage, Section, Ul, C, Strong } from "@/components/legal-page";
import { LEGAL_EMAIL } from "@/lib/site-contact";
import DmcaForm from "./dmca-form";

export const metadata: Metadata = {
  title: "DMCA / Takedown Request — ExtenSilica",
  description:
    "Submit a DMCA or intellectual property takedown request for content published on the ExtenSilica registry.",
};

export default function DmcaPage() {
  return (
    <LegalPage
      title="DMCA / Takedown Request"
      subtitle="If you believe content published on ExtenSilica infringes your intellectual property rights, use this page to submit a formal takedown request."
      updated="December 14, 2026"
      current="/legal/dmca"
    >
      <div className="space-y-10">

        <Section id="overview" title="Overview">
          <p>
            ExtenSilica respects intellectual property rights and responds to
            notices under the Digital Millennium Copyright Act (<Strong>DMCA</Strong>)
            and under the Marco Civil da Internet (Lei nº 12.965/2014). We will
            respond promptly to a valid takedown request. [Counsel review: confirm
            how the DMCA notice and Lei nº 12.965/2014 sit together before
            publication.]
          </p>
          <p>
            Before submitting, please confirm that:
          </p>
          <Ul>
            <li>You are the rights holder or authorized to act on their behalf.</li>
            <li>
              The content is actually infringing — filing a knowingly false DMCA
              claim is a violation of 17 U.S.C. § 512(f) and may expose you to
              liability.
            </li>
            <li>
              You have not already resolved this directly with the package author.
              Many issues can be resolved quickly through communication.
            </li>
          </Ul>
        </Section>

        <Section id="authorship" title="If the package is under the wrong account">
          <p>
            A listed package is one the server measured. If you are the author
            and the package is under another account, the usual path is the{" "}
            <Strong>Request authorship</Strong> flow on the package page, described
            in the{" "}
            <a href="/legal/terms#ownership-claims" className="text-primary underline">
              Terms
            </a>
            . A takedown notice remains available when the work is not yours to
            publish.
          </p>
          <p>
            A takedown notice is the path when the package contains work that is
            not yours. Use the form at the bottom of this page.
          </p>
        </Section>

        <Section id="process" title="Our Process">
          <p>
            When we receive a valid takedown request we will:
          </p>
          <Ul>
            <li>
              <Strong>Acknowledge</Strong> receipt as soon as reasonably possible.
            </li>
            <li>
              <Strong>Notify</Strong> the package author, or the account that ran
              the experiment, and give them an opportunity to respond.
            </li>
            <li>
              <Strong>Act</Strong> within a reasonable timeframe. For a package,
              that is typically yanking the affected version or removing the
              package. For a public experiment, that is withdrawing it from public
              view: the page at{" "}
              <C>https://extensilica.com/try/&lt;id&gt;</C> comes down, even
              though the owner cannot delete it. Complete deletion of package
              artifacts is reserved for confirmed illegal content or a court order.
            </li>
            <li>
              <Strong>Restore</Strong> content if a valid counter-notice is received
              and no court order prevents restoration (see counter-notice section below).
            </li>
          </Ul>
        </Section>

        <Section id="counter-notice" title="Counter-Notice">
          <p>
            If your content was removed in response to a DMCA claim you believe was
            filed in error or misidentified, you may submit a counter-notice to{" "}
            <a
              href={`mailto:${LEGAL_EMAIL}`}
              className="text-primary underline"
            >
              {LEGAL_EMAIL}
            </a>
            {" "}with the following information:
          </p>
          <Ul>
            <li>Your name, address, phone number, and email address.</li>
            <li>
              Identification of the content that was removed and its location before
              removal.
            </li>
            <li>
              A statement under penalty of perjury that you have a good faith belief
              the content was removed by mistake or misidentification.
            </li>
            <li>
              A statement that you consent to the jurisdiction of the federal court in
              your district, and that you will accept service of process from the
              original complainant. [Counsel review: this sentence is the DMCA
              counter-notice form. The Terms choose Brazilian law and the courts of
              São Paulo. Confirm how the two sit together.]
            </li>
            <li>Your physical or electronic signature.</li>
          </Ul>
          <p>
            Upon receiving a valid counter-notice we will notify the original
            complainant and, where required by applicable law, restore the content
            unless the complainant seeks a court order.
          </p>
        </Section>

        <Section id="repeat-infringers" title="Repeat Infringers">
          <p>
            ExtenSilica maintains a policy of terminating accounts of users who are
            found to be repeat infringers of intellectual property rights, in
            appropriate circumstances.
          </p>
        </Section>

        <Section id="submit" title="Submit a Takedown Request">
          <p>
            Complete the form below. All fields marked <Strong>*</Strong> are
            required. You can also email{" "}
            <a
              href={`mailto:${LEGAL_EMAIL}`}
              className="text-primary underline"
            >
              {LEGAL_EMAIL}
            </a>
            {" "}directly if you prefer.
          </p>

          <div className="pt-4">
            <DmcaForm />
          </div>
        </Section>

      </div>
    </LegalPage>
  );
}
