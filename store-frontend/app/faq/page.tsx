import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal-page";
import { CONTACT_EMAIL, LEGAL_EMAIL, SUPPORT_EMAIL } from "@/lib/site-contact";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "How ExtenSilica checks a custom RISC-V extension and measures cycles, time and area on your C.",
};

interface FaqItem {
  q: string;
  a: React.ReactNode;
}

interface FaqGroup {
  title: string;
  id: string;
  items: FaqItem[];
}

function C({ children }: { children: React.ReactNode }) {
  return (
    <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
      {children}
    </code>
  );
}

const GROUPS: FaqGroup[] = [
  {
    title: "Trying an extension",
    id: "try",
    items: [
      {
        q: "What is ExtenSilica?",
        a: (
          <>
            ExtenSilica runs a custom RISC-V extension on real RTL. You pick an
            extension, send your C, and the server returns cycles, time and area.
            A package is listed only when that check passes.
          </>
        ),
      },
      {
        q: "What is /try?",
        a: (
          <>
            <Link href="/try" className="text-primary underline">
              /try
            </Link>{" "}
            is the page where you choose a listed extension and submit C. The
            same path is <C>xsil try --extension &lt;name&gt; prog.c</C>. The
            run happens on the server. The result page keeps the numbers, the
            tool versions and the hash of the source.
          </>
        ),
      },
      {
        q: "What is public, and what is private?",
        a: (
          <>
            A public experiment keeps the C source, the inputs and the result.
            Anyone signed in can run that source again. A private experiment
            deletes the C source, the binaries and the container after the run.
            The signed-in account that submitted it keeps the numbers, the tool
            versions and the hash. Other accounts do not see that result.
          </>
        ),
      },
      {
        q: "What does the hash prove?",
        a: (
          <>
            The hash names the source that was registered. A later copy of the C
            with the same hash is that registered source. The hash does not
            prove that the source ran.
          </>
        ),
      },
      {
        q: "What can the owner account do?",
        a: (
          <>
            The owner is the signed-in site account, the same account as{" "}
            <C>xsil login</C>. That account can submit the experiment and, when
            the experiment is private, is the only account that can open the
            result. On a public experiment the source stays, so any signed-in
            account can run it again. The new run is still owned by the account
            that first registered the source. The owner cannot delete a public
            experiment.
          </>
        ),
      },
      {
        q: "What are the limits?",
        a: (
          <>
            The C source and the inputs are each limited to 64 KiB. An account
            can submit 20 experiments and builds in an hour. An experiment has
            600 seconds. A publish body is limited to 8 MiB, and an account can
            publish 5 packages a day.
          </>
        ),
      },
    ],
  },
  {
    title: "How a measurement is made",
    id: "measure",
    items: [
      {
        q: "How do you measure?",
        a: (
          <>
            The reference program and the extension run in the same binary, on
            the same lean NEORV32 SoC, with no cache. An empty call is measured
            and subtracted, so the reported cycles are the program rather than
            the harness. Time is those cycles divided by the median Fmax of that
            core. The table also shows the Fmax range across place-and-route
            seeds. Area is the ECP5 synthesis of that SoC, including the LUT
            cost of the extension. The toolchain is pinned on the server. It is
            not taken from the machine that published the package.
          </>
        ),
      },
      {
        q: "Why are cycles not time?",
        a: (
          <>
            The two cores can close timing at different frequencies. The
            reference time uses the Fmax of the core without the CFU. The
            extension time uses the Fmax of the core with the CFU. A cycle
            ratio and a time ratio are different numbers when those two Fmax
            values differ. Both are reported.
          </>
        ),
      },
      {
        q: "What are levels A, B and C?",
        a: (
          <>
            Level A is a publication the server has checked and measured on the
            NEORV32: cycles, time and area. The extensions listed today are
            level A. Level B is that same check on other open cores: CV32E40P
            and CHERIoT-Ibex. Level C is that check on Rocket with RoCC, Snitch,
            and XuanTie. Nothing is listed at B or C yet. A package that does
            not pass the gate is out.
          </>
        ),
      },
      {
        q: "What does the gate check?",
        a: (
          <>
            The manifest, the license, the hashes, the RTL, the C header and the
            example. The RTL has to be the NEORV32 custom function unit, and it
            has to run. The server then builds the model in Verilator,
            synthesizes the SoC, and executes the standard program. A failure
            at any of those steps keeps the package off the list.
          </>
        ),
      },
    ],
  },
  {
    title: "Publishing",
    id: "publishing",
    items: [
      {
        q: "What has to be in the package?",
        a: (
          <>
            RTL for the NEORV32 CFU, a C header, <C>xs_ref</C> and <C>xs_acc</C>,
            test inputs, and a manifest with the name, the version, the license,
            and how to adopt the work. <C>xsil new &lt;name&gt;</C> writes that
            skeleton. The ISA is <C>rv32imc_zicsr_zifencei</C> with the CFU
            enabled.
          </>
        ),
      },
      {
        q: "How do I publish?",
        a: (
          <>
            <pre className="overflow-x-auto rounded-md border bg-muted/50 p-4 font-mono text-sm">
              cargo install xsil{"\n"}
              xsil new &lt;name&gt;{"\n"}
              xsil login &amp;&amp; xsil publish
            </pre>
            <p className="mt-3">
              Edit the skeleton before you publish. The package is listed only
              if it passes the gate. The path is also on{" "}
              <Link href="/contributing" className="text-primary underline">
                Contributing
              </Link>
              .
            </p>
          </>
        ),
      },
      {
        q: "How does an author say how to adopt the extension?",
        a: (
          <>
            Put a public repository in the manifest, or a contact address when
            the source is not public. The license is required either way. The
            extension page shows that link next to the measurement.
          </>
        ),
      },
      {
        q: "Is ExtenSilica free?",
        a: (
          <>
            Yes. There are no paid tiers and no payment processing. Rate limits
            exist so one account cannot fill the queue.
          </>
        ),
      },
    ],
  },
  {
    title: "Account",
    id: "account",
    items: [
      {
        q: "Who operates ExtenSilica?",
        a: (
          <>
            ExtenSilica operates the server. It is not affiliated with RISC-V
            International. Contact{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary underline">
              {CONTACT_EMAIL}
            </a>
            .
          </>
        ),
      },
      {
        q: "Can I delete my account?",
        a: (
          <>
            Email{" "}
            <a href={`mailto:${SUPPORT_EMAIL}`} className="text-primary underline">
              {SUPPORT_EMAIL}
            </a>
            . We remove the email, the password hash and the API token. A listed
            package stays, under the username, because the measurement is public.
          </>
        ),
      },
      {
        q: "How do I report a package?",
        a: (
          <>
            Email{" "}
            <a href={`mailto:${LEGAL_EMAIL}`} className="text-primary underline">
              {LEGAL_EMAIL}
            </a>{" "}
            with the package name and what is wrong. See the{" "}
            <Link href="/legal/terms" className="text-primary underline">
              Terms
            </Link>
            .
          </>
        ),
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <LegalPage
      title="Frequently Asked Questions"
      subtitle="How a custom extension is checked, and how cycles, time and area are measured."
      updated="13 December 2026"
      current="/faq"
    >
      <div className="mb-10 flex flex-wrap gap-2">
        {GROUPS.map((g) => (
          <a
            key={g.id}
            href={`#${g.id}`}
            className="rounded-full border bg-muted/30 px-3 py-1 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            {g.title}
          </a>
        ))}
      </div>

      <div className="space-y-14">
        {GROUPS.map((group) => (
          <div key={group.id} id={group.id} className="scroll-mt-24">
            <h2 className="mb-6 text-sm font-bold uppercase tracking-widest text-muted-foreground">
              {group.title}
            </h2>
            <div className="space-y-8">
              {group.items.map(({ q, a }) => (
                <div key={q} className="border-b pb-8 last:border-0 last:pb-0">
                  <h3 className="mb-3 text-base font-semibold">{q}</h3>
                  <div className="space-y-2 text-sm leading-relaxed text-muted-foreground">
                    {a}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </LegalPage>
  );
}
