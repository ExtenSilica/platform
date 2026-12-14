import type { Metadata } from "next";
import { LegalPage, Section, Ul, C, Strong } from "@/components/legal-page";
import { LEGAL_EMAIL, SUPPORT_EMAIL } from "@/lib/site-contact";

export const metadata: Metadata = {
  title: "Privacy Policy — ExtenSilica",
  description:
    "How ExtenSilica collects, uses, and protects data from registry users.",
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      subtitle="We collect the minimum amount of data necessary to operate the registry. We do not sell your data, serve advertising, or use third-party analytics."
      updated="December 14, 2026"
      current="/legal/privacy"
    >
      <div className="space-y-10">

        <Section id="overview" title="Overview">
          <p>
            ExtenSilica checks a custom RISC-V extension and measures cycles, time
            and area. This policy explains what data we collect, why we collect it,
            how we store it, and your rights with respect to it.
          </p>
          <p>
            An experiment is tied to the signed-in account. A private experiment
            deletes the C source after the run. We do not sell your data, serve
            advertising, or use third-party analytics.
          </p>
        </Section>

        <Section id="data-collected" title="1. Data We Collect">

          <p><Strong>1.1  Account registration</Strong></p>
          <p>When you create an account we collect:</p>
          <Ul>
            <li><Strong>Username</Strong> — public identifier for your account and packages.</li>
            <li>
              <Strong>Email address</Strong> — used for account management and security
              notices. Never exposed publicly.
            </li>
            <li>
              <Strong>Password</Strong> — stored as a bcrypt hash (rounds ≥ 12).
              We never store or transmit your password in plaintext.
            </li>
            <li>
              <Strong>API token</Strong> — a random opaque token generated at login and
              used to authenticate CLI requests. Stored as a unique token; you can
              invalidate it at any time by logging out.
            </li>
            <li>
              <Strong>Optional profile fields</Strong> — bio text and avatar URL, if you
              choose to add them. Both are public.
            </li>
          </Ul>

          <p className="pt-2"><Strong>1.2  Package publishing</Strong></p>
          <p>When you publish a package we record:</p>
          <Ul>
            <li>
              Package metadata: name, slug, description, version, ISA, targets,
              toolchain, license, keywords, README, repository URL, changelog.
            </li>
            <li>
              The measurement the server produced for that package: cycles, time
              and area, and the checks that passed. That record is public on the
              extension page.
            </li>
            <li>The <C>.xsil</C> archive file, stored on the server disk.</li>
            <li>
              SHA-256 checksums of the archive and its non-manifest payload
              (computed client-side by the CLI and verified on the server).
            </li>
            <li>Publish timestamp and the authoring account ID.</li>
            <li>
              The account that published it. The server does not list a package
              that has not passed the gate.
            </li>
          </Ul>

          <p className="pt-2"><Strong>1.3  Experiments</Strong></p>
          <p>
            An experiment is tied to the signed-in account. What we keep depends
            on whether the run is public or private.
          </p>
          <Ul>
            <li>
              <Strong>Public.</Strong> We keep the C, the inputs, the results,
              the tool versions, and the account. There is no automatic expiry.
              The owner cannot delete a public experiment. ExtenSilica may
              withdraw it under the Terms.
            </li>
            <li>
              <Strong>Private.</Strong> When the run ends we delete the C, the
              binaries, and the container. We keep the numbers, the tool
              versions, a hash of the source, and the account, for the life of
              the service.
            </li>
            <li>
              <Strong>Usage.</Strong> For each account we append a row with the
              extension, the queue (experiment or build), and the seconds used.
              That row is kept for the life of the service. There is no
              automatic purge.
            </li>
          </Ul>
          <p>
            No experiment code is used to train an AI model without a separate
            authorization.
          </p>

          <p className="pt-2"><Strong>1.4  Download events</Strong></p>
          <p>
            When a <C>.xsil</C> file is downloaded we still record a{" "}
            <Strong>daily bucket</Strong>: package, version, date, and count.
            No user identity, IP address, or user-agent string is stored in
            this bucket. The site does not display that count.
          </p>

          <p className="pt-2"><Strong>1.5  Server access logs</Strong></p>
          <p>
            Our web servers produce standard HTTP access logs that include IP address,
            requested URL, HTTP method, response code, and timestamp. These logs are
            used for security investigation and service diagnostics and are purged
            after <Strong>30 days</Strong>.
          </p>

          <p className="pt-2"><Strong>1.6  Organizations</Strong></p>
          <p>
            When you create or join an organization we store the organization
            slug, display name, optional description, optional avatar URL, and
            membership records (which user belongs to which organization, in what
            role — <Strong>owner</Strong>, <Strong>admin</Strong>, or{" "}
            <Strong>member</Strong>). Organization names, slugs, descriptions,
            avatars, and the public list of members are visible on the
            organization profile at <C>/orgs/&lt;slug&gt;</C>. Email addresses of
            members are never exposed through the organization page. Packages
            published under a scoped slug (<C>@org/pkg</C>) are attributed to the
            organization in the registry index.
          </p>

          <p className="pt-2"><Strong>1.7  Ownership requests</Strong></p>
          <p>
            When you file a <Strong>Request authorship</Strong> for a package we
            store: the requesting user ID, the target package ID, the free-text
            <Strong> reason</Strong> you provide, optional <Strong>evidence
            URLs</Strong> (e.g., upstream repository, commit-signing GPG key,
            domain proof), the request status (<C>pending</C>, <C>approved</C>,{" "}
            <C>rejected</C>, <C>withdrawn</C>), and — once a decision is made —
            the deciding admin&rsquo;s user ID, the decision timestamp, and an
            optional decision note. The reason, evidence URLs, and decision note
            are visible to ExtenSilica platform admins reviewing the request.
            The summary of approved requests (who now owns which package) is
            public, as it is reflected in package ownership; the underlying
            reason, evidence URLs, and decision notes are not.
          </p>

          <p className="pt-2"><Strong>1.8  Country of affiliation</Strong></p>
          <p>
            An author may declare a country of affiliation for each author in
            the package manifest. The field is optional. It is an ISO 3166-1
            alpha-2 code, for example <C>BR</C>. It is the country where the
            work was done. The author declares it. We do not infer it from an
            IP address, an email address, or the account. When an author
            declares it, it is public.
          </p>

        </Section>

        <Section id="use" title="2. How We Use Your Data">
          <Ul>
            <li>
              <Strong>Account data</Strong> (username, email, password hash, API
              token) is used to authenticate you, associate packages with your
              account, and contact you about security issues related to your account.
            </li>
            <li>
              <Strong>Package metadata and files</Strong> are indexed and made
              publicly available through the registry website and API.
            </li>
            <li>
              <Strong>Download event data</Strong> is an aggregate count of
              archive downloads. The site does not display that count. It is not
              used for profiling or advertising.
            </li>
            <li>
              <Strong>Experiment data</Strong> is used to run the measurement,
              to show a public experiment, and to count usage per account. It is
              not used to train an AI model without a separate authorization.
            </li>
            <li>
              <Strong>Server access logs</Strong> are used to investigate abuse,
              diagnose service outages, and monitor for unusual traffic patterns that
              may indicate an attack.
            </li>
          </Ul>
          <p>
            We do not use your data for advertising, sell it to third parties, or
            share it with any analytics or marketing service.
          </p>
        </Section>

        <Section id="public-data" title="3. What Is Publicly Visible">
          <p>
            The following information is visible to anyone who visits the registry,
            with or without an account:
          </p>
          <Ul>
            <li>Your username and optional bio / avatar.</li>
            <li>
              All packages you have published, including their full version
              history, metadata, and README content. Download counts are not
              shown.
            </li>
            <li>
              A public experiment you ran: the C, the inputs, the results, the
              tool versions, and the account. A private experiment is not public.
            </li>
            <li>
              A country of affiliation an author declared on a package. The
              field is optional. We do not infer it.
            </li>
            <li>
              Ownership transfers resulting from approved authorship requests
              (the fact that user <em>X</em> is now the owner of package{" "}
              <em>Y</em> is public). The textual reason and evidence URLs you
              submitted in the request are <Strong>not</Strong> public — only
              platform admins see them.
            </li>
          </Ul>
          <p>
            Your <Strong>email address is never publicly exposed</Strong>. It is not
            included in any API response or public profile page.
          </p>
        </Section>

        <Section id="security" title="4. Security">
          <p>
            We take reasonable technical and organizational measures to protect your
            data:
          </p>
          <Ul>
            <li>Passwords are hashed with bcrypt (min. 12 rounds).</li>
            <li>
              API tokens are random, opaque strings stored in the database. Tokens
              are transmitted over HTTPS only.
            </li>
            <li>
              The server checks the archive hash when a package is published and
              when the gate runs. A file that does not match is rejected.
            </li>
            <li>
              Access to production infrastructure is limited to authorized
              maintainers.
            </li>
          </Ul>
          <p>
            No security measure is perfect. If you discover a security vulnerability,
            please disclose it responsibly via the project&rsquo;s GitHub repository
            before making it public.
          </p>
        </Section>

        <Section id="retention" title="5. Data Retention">
          <Ul>
            <li>
              <Strong>Published package artifacts and metadata</Strong> are retained
              indefinitely. Version immutability is a core guarantee of the registry;
              users and tools that depend on packages must be able to reproduce their
              builds at any future time.
            </li>
            <li>
              <Strong>Account data</Strong> is retained for as long as your account
              exists. You may request account deletion at any time (see Your Rights
              below). On deletion we remove your email, password hash, and API token.
              Your username and published packages remain in the registry under your
              username to preserve authorship attribution.
            </li>
            <li>
              <Strong>Server access logs</Strong> are automatically purged after 30 days.
            </li>
            <li>
              <Strong>A public experiment</Strong> (C, inputs, results, tool
              versions, and the account) is kept for the life of the service.
              There is no automatic expiry. The owner cannot delete it.
              ExtenSilica may withdraw it under the Terms.
            </li>
            <li>
              <Strong>A private experiment</Strong> loses the C, the binaries,
              and the container when the run ends. The numbers, the tool
              versions, the hash, and the account are kept for the life of the
              service.
            </li>
            <li>
              <Strong>Usage rows</Strong> (account, extension, queue, seconds)
              are kept for the life of the service. There is no automatic purge.
            </li>
            <li>
              <Strong>Download event buckets</Strong> are retained indefinitely
              as aggregate counters. No personal data is stored in them, and the
              site does not display the count.
            </li>
            <li>
              <Strong>Ownership request records</Strong> (reason, evidence URLs,
              decision notes) are retained for audit purposes as long as the
              associated package exists. If you close your account they remain
              associated with the (now-anonymous) user ID; you may request their
              removal at the time you close your account.
            </li>
          </Ul>
        </Section>

        <Section id="cookies" title="6. Cookies and Tracking">
          <p>
            ExtenSilica does not set advertising cookies, cross-site tracking cookies,
            or fingerprinting scripts. No third-party analytics scripts (Google
            Analytics, Mixpanel, etc.) are loaded on any page.
          </p>
          <p>
            The website uses a single session mechanism: an API token stored in{" "}
            <C>localStorage</C> by the browser after you log in. This token is sent
            with authenticated API requests only. It is not a cookie and is not shared
            with any third party.
          </p>
        </Section>

        <Section id="third-parties" title="7. Third-Party Services">
          <p>
            <Strong>Cloudflare</Strong> proxies the site and the API and serves
            the CDN. It sees IP addresses and the requests.
          </p>
          <p>
            <Strong>GitHub</Strong> and <Strong>Google</Strong> are the OAuth
            login providers. Both are active. Each receives the login that you
            start with that provider.
          </p>
          <p>
            <Strong>Hostinger</Strong> hosts the server. Package archives and
            experiment files are stored on that server&rsquo;s disk. Hostinger
            sees the traffic that reaches the machine.
          </p>
        </Section>

        <Section id="rights" title="8. Your Rights">
          <p>
            The controller is Felipe Thomaz Pedroni, a natural person (pessoa
            física), São Paulo, Brazil.
          </p>
          <p>
            The encarregado is Felipe Thomaz Pedroni,{" "}
            <a href={`mailto:${LEGAL_EMAIL}`} className="text-primary underline">
              {LEGAL_EMAIL}
            </a>
            .
          </p>
          <p>
            Under the Lei Geral de Proteção de Dados (Lei nº 13.709/2018) you
            may ask us to:
          </p>
          <Ul>
            <li>
              <Strong>Confirm</Strong> that we process personal data about you,
              and <Strong>access</Strong> that data.
            </li>
            <li>
              <Strong>Correct</Strong> incomplete, inaccurate, or outdated data.
            </li>
            <li>
              <Strong>Anonymize, block, or delete</Strong> data that is
              unnecessary, excessive, or processed out of compliance with the
              LGPD.
            </li>
            <li>
              <Strong>Port</Strong> data you provided, where the LGPD requires it.
            </li>
            <li>
              Be told which public and private entities we have shared your data
              with.
            </li>
            <li>
              Be told that you may refuse consent and what the consequences are,
              and <Strong>revoke consent</Strong>.
            </li>
            <li>
              Petition the Autoridade Nacional de Proteção de Dados.
            </li>
          </Ul>
          <p>
            Closing an account removes the email, the password hash, and the API
            token. Published package artifacts stay, because a published version
            is immutable. The owner cannot delete a public experiment. No
            experiment code is used to train an AI model without a separate
            authorization.
          </p>
          <p>
            To exercise any of these rights, write to{" "}
            <a href={`mailto:${LEGAL_EMAIL}`} className="text-primary underline">
              {LEGAL_EMAIL}
            </a>
            {" "}or contact us via the project&rsquo;s{" "}
            <a
              href="https://github.com/ExtenSilica/xsil"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline"
            >
              GitHub repository
            </a>
            . We will respond within a reasonable time.
          </p>
        </Section>

        <Section id="children" title="9. Children's Privacy">
          <p>
            The Service is not directed at children under the age of 13. We do not
            knowingly collect personal data from children. If you believe we have
            inadvertently collected such data, please contact us immediately.
          </p>
        </Section>

        <Section id="changes" title="10. Changes to This Policy">
          <p>
            We may update this Privacy Policy from time to time. Material changes will
            be announced via the project&rsquo;s GitHub repository and reflected in
            the &ldquo;Last updated&rdquo; date at the top of this page. Continued
            use of the Service after changes take effect constitutes acceptance of the
            revised policy.
          </p>
        </Section>

        <Section id="contact" title="11. Contact">
          <p>
            Privacy questions:{" "}
            <a href={`mailto:${LEGAL_EMAIL}`} className="text-primary underline">
              {LEGAL_EMAIL}
            </a>
            . Account and data requests:{" "}
            <a href={`mailto:${SUPPORT_EMAIL}`} className="text-primary underline">
              {SUPPORT_EMAIL}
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
            . We will respond within a reasonable time.
          </p>
        </Section>

      </div>
    </LegalPage>
  );
}
