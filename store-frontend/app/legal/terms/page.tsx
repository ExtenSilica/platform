import type { Metadata } from "next";
import { LegalPage, Section, Ul, C, Strong } from "@/components/legal-page";
import { LEGAL_EMAIL } from "@/lib/site-contact";

export const metadata: Metadata = {
  title: "Terms of Service — ExtenSilica",
  description:
    "Terms governing your use of the ExtenSilica .xsil package registry.",
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      subtitle="Please read these terms carefully before using the ExtenSilica registry."
      updated="May 9, 2026"
      current="/legal/terms"
    >
      <div className="space-y-10">

        <Section id="acceptance" title="1. Acceptance of Terms">
          <p>
            By accessing or using ExtenSilica (the &ldquo;Service&rdquo;) — including
            the website, the registry API, and the <C>xsil</C> command-line tool —
            you agree to be bound by these Terms of Service (&ldquo;Terms&rdquo;). If
            you do not agree to these Terms you must not use the Service.
          </p>
          <p>
            If you are using the Service on behalf of an organization, you represent
            that you have the authority to bind that organization to these Terms.
          </p>
        </Section>

        <Section id="service" title="2. Description of the Service">
          <p>
            ExtenSilica checks a custom RISC-V extension and measures cycles, time
            and area on real RTL. A registered user publishes a <C>.xsil</C>{" "}
            package with <C>xsil publish</C>. The package is listed only if the
            server gate passes. Anyone can browse a listed extension and, with an
            account, run their own C on it.
          </p>
          <p>
            <C>xsil new &lt;name&gt;</C> writes the skeleton on your machine:
            manifest, CFU RTL, C header, <C>xs_ref</C> and <C>xs_acc</C>, and the
            license. It does not publish on your behalf. The page at <C>/wizard</C>{" "}
            points at that command.
          </p>
          <p>
            The Service is provided free of charge. We reserve the right to
            introduce usage limits or modify the feature set at any time with
            reasonable notice.
          </p>
        </Section>

        <Section id="stewardship" title="3. Stewardship and technical coordination">
          <p>
            ExtenSilica operates the Service as interim technical steward of the
            public registry and <C>.xsil</C> format. We coordinate open technical work
            (publication, ownership claims, implementation requests, verification) and
            publish adoption metrics. We do <Strong>not</Strong> hold user funds, process
            payments, set prices, or broker contracts on the Service.
          </p>
          <p>
            Optional funding-contact fields on implementation requests are pointers to
            off-platform arrangements only. See{" "}
            <a href="/contributing" className="text-primary underline">
              Contributing
            </a>{" "}
            on this site for more detail.
          </p>
        </Section>

        <Section id="catalog-labels" title="4. What is listed">
          <p>
            <Strong>A listed package is a custom extension the server measured.</Strong>{" "}
            The RTL has to target the NEORV32 custom function unit and run. The
            package also needs a C header, <C>xs_ref</C> and <C>xs_acc</C>, and a
            manifest. ExtenSilica lists the package only after the server checks
            those parts and measures cycles, time and area. A specification sheet
            that never ran is not listed.
          </p>
          <p>
            The measurement is a report of that run. It is not a warranty, and it
            is not a statement by <Strong>RISC-V International</Strong>. ExtenSilica
            is not affiliated with RISC-V International. Names of other projects
            in a package description do not imply endorsement.
          </p>
          <p>
            The author keeps the license declared in the manifest. Adoption is the
            repository or the contact the author names. ExtenSilica does not
            relicense that work.
          </p>
        </Section>

        <Section id="ownership-claims" title="5. Ownership and Authorship Claims">
          <p>
            <Strong>Authors retain ownership.</Strong> ExtenSilica does not claim
            any intellectual property rights over packages. Each package is
            distributed under the license declared in its manifest.
          </p>
          <p>
            <Strong>Request authorship.</Strong> If a package appears under
            another account and you are the author, you may file an{" "}
            <Strong>ownership request</Strong> from the package page. ExtenSilica
            administrators review each request and, on approval, transfer the
            package to your account. Approval is at our discretion; we may
            require evidence of authorship (commit-signing keys, domain control,
            or repository membership).
          </p>
          <p>
            Filing a knowingly false ownership request, or one made in bad
            faith, may result in account suspension and counts as a violation of
            these Terms.
          </p>
        </Section>

        <Section id="accounts" title="6. Accounts and Registration">
          <p>
            Publishing packages requires a registered account. When you create an
            account you agree to:
          </p>
          <Ul>
            <li>
              Provide accurate, complete, and current registration information.
            </li>
            <li>
              Maintain the confidentiality of your password and API token. You are
              solely responsible for all activity that occurs under your credentials.
            </li>
            <li>
              Notify us immediately if you become aware of any unauthorized use of
              your account.
            </li>
            <li>
              Not create accounts programmatically, in bulk, or for the purpose of
              abusing the Service.
            </li>
          </Ul>
          <p>
            You may not share, transfer, or sell your account or API token to another
            person or entity. Each account is personal to the individual or
            organization that created it.
          </p>
        </Section>

        <Section id="content" title="7. Published Content and Package Author Responsibility">
          <p>
            <Strong>License grant.</Strong> By publishing a package you grant
            ExtenSilica and its users a worldwide, royalty-free, non-exclusive
            license to store, distribute, display, and access the package under
            the license you declare in the package manifest. This license is
            necessary to operate the registry. (See Section 4 above for our
            ownership / authorship rules.)
          </p>
          <p>
            <Strong>Authors are responsible for their content.</Strong> By publishing a
            package you represent and warrant that:
          </p>
          <Ul>
            <li>
              You have the legal right to publish the package and all files it contains
              under the declared license.
            </li>
            <li>
              The package does not contain malware, ransomware, spyware, cryptocurrency
              miners, rootkits, or any code designed or likely to cause harm to users,
              their systems, or third parties.
            </li>
            <li>
              The package does not infringe any patent, trademark, trade secret,
              copyright, or other intellectual property right of any third party.
            </li>
            <li>
              The package does not contain content that is defamatory, fraudulent,
              deceptive, or that violates applicable law.
            </li>
            <li>
              Any executable artifacts included in the package (simulation binaries,
              scripts, FPGA bitstreams) perform only the functions described in the
              package documentation.
            </li>
          </Ul>
          <p>
            <Strong>Executable artifacts.</Strong> Because <C>.xsil</C> packages may
            contain executable code (simulation entry points, test scripts, RISC-V
            binaries), users who install and run packages do so at their own risk. We
            strongly recommend reviewing package source and checksums before executing
            content from unknown authors. ExtenSilica verifies archive integrity via
            SHA-256 checksums but does not perform behavioral analysis of package
            contents.
          </p>
        </Section>

        <Section id="intellectual-property" title="8. Intellectual Property of the Service">
          <p>
            The ExtenSilica website, registry infrastructure, and <C>xsil</C> CLI are
            open-source software. The name &ldquo;ExtenSilica&rdquo; and associated
            branding are owned by the project maintainers. You may not use the
            ExtenSilica name or logo in a way that implies endorsement or affiliation
            without prior written permission.
          </p>
        </Section>

        <Section id="prohibited" title="9. Prohibited Conduct">
          <p>You may not use the Service to:</p>
          <Ul>
            <li>
              Publish or distribute malicious, harmful, unlawful, or abusive content
              of any kind.
            </li>
            <li>
              Circumvent, disable, or otherwise interfere with security features of
              the Service.
            </li>
            <li>
              Attempt to gain unauthorized access to the Service, other accounts, or
              any connected systems.
            </li>
            <li>
              Conduct denial-of-service attacks, excessive automated scraping, or any
              activity that degrades the Service for others.
            </li>
            <li>
              Register usernames or package names with the intent to squat, sell, or
              mislead (e.g., typosquatting popular packages).
            </li>
            <li>
              Impersonate another person, organization, or official project, or
              file an ownership request claiming to represent a project you do
              not actually maintain.
            </li>
            <li>
              Upload content that infringes the intellectual property rights of others.
            </li>
            <li>
              Present a measurement, a license, or an authorship claim that the
              server did not check. Repeated misrepresentation may result in
              package removal and account suspension.
            </li>
            <li>
              Use the Service in any manner inconsistent with applicable laws or
              regulations.
            </li>
          </Ul>
        </Section>

        <Section id="moderation" title="10. Content Moderation and Removal">
          <p>
            ExtenSilica reserves the right — but not the obligation — to review,
            moderate, and remove content that violates these Terms or that we
            determine in our sole discretion to be harmful, unlawful, or abusive.
          </p>
          <p>
            <Strong>Takedown requests.</Strong> If you believe a package infringes
            your intellectual property rights, please use our formal{" "}
            <a href="/legal/dmca" className="text-primary underline">
              DMCA / Takedown Request
            </a>
            {" "}page. You will be asked to provide:
          </p>
          <Ul>
            <li>The package name and version(s) at issue.</li>
            <li>A description and URL of your original work.</li>
            <li>An explanation of how the package infringes your rights.</li>
            <li>Your contact information and electronic signature.</li>
          </Ul>
          <p>
            We aim to acknowledge receipt promptly and take appropriate action — typically
            yanking or removing the affected version(s) — within a reasonable timeframe,
            depending on the completeness of the request and the nature of the claim.
          </p>
          <p>
            <Strong>Wrong account.</Strong> If a package is listed under an
            account that is not the author&rsquo;s, the usual path is the
            ownership request in Section 5. Once approved, that author can update
            the package or ask for it to be removed. A takedown request remains
            available.
          </p>
          <p>
            <Strong>Yanking vs. deletion.</Strong> Because published versions are
            immutable by design, most enforcement actions result in a version being{" "}
            <em>yanked</em> — marked as unsafe and excluded from normal resolution —
            rather than deleted. Deletion of package artifacts is reserved for
            situations involving illegal content or court orders.
          </p>
        </Section>

        <Section id="immutability" title="11. Version Immutability">
          <p>
            Once a package version is successfully published it cannot be overwritten.
            You may publish a new version to supersede an older one, or yank a version
            to flag it as unsafe, but the original artifact and its metadata remain in
            the registry. This immutability is a core guarantee of the Service and
            enables reproducible builds.
          </p>
        </Section>

        <Section id="termination" title="12. Account Suspension and Termination">
          <p>
            We reserve the right to suspend or terminate accounts that violate these
            Terms, engage in abusive behavior, or that have been inactive for an
            extended period. We will generally provide notice before taking such action
            except where immediate action is necessary to protect the Service or its
            users.
          </p>
          <p>
            You may close your account at any time. Account closure removes your
            personal data (subject to the retention rules in our Privacy Policy) but
            does not delete packages you have published, as other users may depend on
            them. Packages from closed accounts remain in the registry under their
            last recorded authorship.
          </p>
        </Section>

        <Section id="disclaimer" title="13. Disclaimer of Warranties">
          <p>
            The Service is provided <Strong>&ldquo;as is&rdquo;</Strong> and{" "}
            <Strong>&ldquo;as available&rdquo;</Strong> without warranty of any kind,
            express or implied, including but not limited to warranties of
            merchantability, fitness for a particular purpose, non-infringement, or
            uninterrupted availability.
          </p>
          <p>
            We do not warrant that the Service will be error-free, that defects will
            be corrected, or that the Service or the servers that make it available are
            free of viruses or other harmful components. We do not endorse, verify, or
            accept any responsibility for the accuracy, completeness, or safety of
            third-party packages published on the registry.
          </p>
          <p>
            <Strong>A measurement is a report of that run.</Strong> It is not a
            warranty, a certification, or a statement by a standards body.
          </p>
        </Section>

        <Section id="liability" title="14. Limitation of Liability">
          <p>
            To the maximum extent permitted by applicable law, ExtenSilica and its
            contributors, maintainers, and operators shall not be liable for any
            indirect, incidental, special, consequential, or punitive damages —
            including loss of data, loss of revenue, or damage to systems — arising
            out of or related to your use of or inability to use the Service, even if
            advised of the possibility of such damages.
          </p>
          <p>
            Our total liability to you for any claim arising out of these Terms or the
            Service shall not exceed the amount you paid us in the twelve months
            preceding the claim (which, given that the Service is free, is zero). Some
            jurisdictions do not allow the exclusion of certain warranties or
            limitation of certain liabilities; those limitations apply only to the
            extent permitted by law.
          </p>
        </Section>

        <Section id="indemnification" title="15. Indemnification">
          <p>
            You agree to indemnify, defend, and hold harmless ExtenSilica and its
            contributors from and against any claims, damages, obligations, losses,
            liabilities, costs, or expenses (including reasonable legal fees) arising
            from: (a) your use of the Service; (b) your published packages; (c) your
            violation of these Terms; or (d) your violation of any third-party right.
          </p>
        </Section>

        <Section id="changes" title="16. Changes to These Terms">
          <p>
            We may update these Terms from time to time. When we make material changes
            we will update the &ldquo;Last updated&rdquo; date at the top of this page
            and announce the change via the project&rsquo;s GitHub repository. Your
            continued use of the Service after changes take effect constitutes
            acceptance of the revised Terms.
          </p>
        </Section>

        <Section id="governing-law" title="17. Governing Law">
          <p>
            These Terms shall be governed by and construed in accordance with
            applicable law. Any disputes arising under these Terms shall be resolved
            through good-faith negotiation, and if necessary, through binding
            arbitration or the courts of competent jurisdiction.
          </p>
        </Section>

        <Section id="contact" title="18. Contact">
          <p>
            Questions, abuse reports, and takedown requests can be sent to{" "}
            <a
              href={`mailto:${LEGAL_EMAIL}`}
              className="text-primary underline"
            >
              {LEGAL_EMAIL}
            </a>
            {" "}or submitted via the project&rsquo;s{" "}
            <a
              href="https://github.com/ExtenSilica/xsil"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline"
            >
              GitHub repository
            </a>
            .
          </p>
        </Section>

      </div>
    </LegalPage>
  );
}
