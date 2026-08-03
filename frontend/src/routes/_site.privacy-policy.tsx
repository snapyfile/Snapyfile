import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "../components/LegalPage";

export const Route = createFileRoute("/_site/privacy-policy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy | SnapyFile" },
      {
        name: "description",
        content:
          "How SnapyFile collects, uses, and protects your data. Most tools process files entirely in your browser.",
      },
      { property: "og:title", content: "Privacy Policy | SnapyFile" },
      {
        property: "og:description",
        content: "How SnapyFile handles your files and personal data.",
      },
    ],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      lastUpdated="July 14, 2026"
      intro={
        <>
          SnapyFile (we) provides free, browser-based PDF tools at
          snapyfile.com (the "Service"). This Privacy Policy explains what information we
          collect, how we use it, and the choices you have. By using SnapyFile, you agree to the
          practices described below.
        </>
      }
      sections={[
        {
          id: "short-version",
          heading: "1. The Short Version",
          body: (
            <p>
              Most SnapyFile tools process your files <strong>entirely inside your browser</strong>.
              Your PDFs are not uploaded to our servers for these tools, they never leave your
              device. For certain tools that require server-side processing, we describe the
              handling separately below. We don't require an account, we don't ask for personal
              details to use the tools, and we don't sell your data.
            </p>
          ),
        },
        {
          id: "information-we-collect",
          heading: "2. Information We Collect",
          body: (
            <>
              <h3 className="font-headline-md text-navy mt-2 mb-1">2.1 Your Documents</h3>
              <ul className="list-disc pl-6 space-y-2">
                <li>
                  <strong>Client-side tools</strong> (merge, split, rotate, watermark, compress,
                  PDF↔image conversion, password protect/unlock, metadata editing): these
                  operations run locally in your browser using JavaScript. Your files are read
                  into your browser's memory and processed there, they are not transmitted to
                  SnapyFile's servers.
                </li>
                <li>
                  <strong>Server-side tools</strong> (where noted on the specific tool page, such
                  as certain conversions or OCR features): your file is uploaded to our servers
                  only for the moment it takes to perform the operation, then discarded
                  immediately. We do not store, review, copy, or retain these files.
                </li>
              </ul>

              <h3 className="font-headline-md text-navy mt-4 mb-1">2.2 Automatically Collected Information</h3>
              <p>Like most websites, we automatically collect limited technical information when you visit, including:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>IP address (typically anonymized or truncated)</li>
                <li>Browser type and version</li>
                <li>Device type and operating system</li>
                <li>Pages visited and general usage patterns (e.g., which tool was used)</li>
                <li>Referring website</li>
              </ul>

              <h3 className="font-headline-md text-navy mt-4 mb-1">2.3 Cookies and Similar Technologies</h3>
              <p>We use cookies and similar technologies for:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li><strong>Essential functionality</strong> (e.g., remembering your preferences, such as theme)</li>
                <li><strong>Analytics</strong> (understanding how visitors use the Service, so we can improve it)</li>
                <li><strong>Advertising</strong> (see Section 4 below)</li>
              </ul>
              <p>
                You can control or disable cookies through your browser settings. Disabling
                cookies may affect some features but will not prevent you from using our core PDF
                tools.
              </p>
            </>
          ),
        },
        {
          id: "how-we-use",
          heading: "3. How We Use Information",
          body: (
            <>
              <p>We use the limited information we collect to:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Operate, maintain, and improve the Service</li>
                <li>Diagnose technical issues and monitor performance</li>
                <li>Understand aggregate usage trends</li>
                <li>Display advertising (see below)</li>
                <li>Comply with legal obligations</li>
              </ul>
              <p>
                We do <strong>not</strong> use your document content for AI training, do not read
                or inspect the contents of your files, and do not sell your document contents to
                any third party.
              </p>
            </>
          ),
        },
        {
          id: "advertising",
          heading: "4. Advertising",
          body: (
            <>
              <p>
                SnapyFile is supported by advertising, including through <strong>Google AdSense</strong>.
                Google and its partners may use cookies and similar technologies to serve ads
                based on your visits to this and other websites.
              </p>
              <ul className="list-disc pl-6 space-y-1">
                <li>
                  Learn more at{" "}
                  <a
                    href="https://policies.google.com/technologies/partner-sites"
                    className="text-coral hover:underline"
                  >
                    policies.google.com/technologies/partner-sites
                  </a>
                </li>
                <li>
                  Opt out via{" "}
                  <a href="https://adssettings.google.com" className="text-coral hover:underline">
                    Google Ads Settings
                  </a>{" "}
                  or{" "}
                  <a href="http://www.aboutads.info" className="text-coral hover:underline">
                    aboutads.info
                  </a>
                </li>
              </ul>
              <p>
                We may introduce additional advertising or monetization partners in the future;
                this policy will be updated accordingly.
              </p>
            </>
          ),
        },
        {
          id: "third-parties",
          heading: "5. Third-Party Service Providers",
          body: (
            <>
              <p>We may use third-party services for functions such as:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Website hosting (e.g., Vercel, Netlify, Cloudflare)</li>
                <li>Analytics (e.g., Google Analytics or similar)</li>
                <li>Advertising (e.g., Google AdSense)</li>
              </ul>
              <p>
                These providers may collect information as described in their own privacy
                policies. We select providers that maintain reasonable security and privacy
                standards, but we encourage you to review their policies independently.
              </p>
            </>
          ),
        },
        {
          id: "retention",
          heading: "6. Data Retention",
          body: (
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <strong>Client-side processed files</strong>: never stored by us; they exist only
                in your browser session and are cleared when you close or refresh the tab.
              </li>
              <li>
                <strong>Server-side processed files</strong> (where applicable): discarded as soon
                as the operation finishes, they are never written to long-term storage.
              </li>
              <li>
                <strong>Technical/analytics data</strong>: retained only as long as necessary for
                the purposes described above, in aggregated or anonymized form where possible.
              </li>
            </ul>
          ),
        },
        {
          id: "your-rights",
          heading: "7. Your Rights and Choices",
          body: (
            <>
              <p>
                Depending on your location, you may have rights under laws such as the GDPR
                (EU/UK) or CCPA/CPRA (California), including the right to:
              </p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Know what information we collect</li>
                <li>Request access to or deletion of your information</li>
                <li>Opt out of the sale or sharing of personal information (we do not sell personal information)</li>
                <li>Object to or restrict certain processing</li>
              </ul>
              <p>
                To exercise these rights, contact us at{" "}
                <a href="mailto:snapyfile@gmail.com" className="text-coral hover:underline">
                  snapyfile@gmail.com
                </a>
                . Because we generally do not collect or retain personally identifiable
                information tied to your document content, most requests can be resolved simply
                by confirming we hold no such data.
              </p>
            </>
          ),
        },
        {
          id: "children",
          heading: "8. Children's Privacy",
          body: (
            <p>
              SnapyFile is not directed to children under 13 (or the relevant age of digital
              consent in your jurisdiction), and we do not knowingly collect personal information
              from children.
            </p>
          ),
        },
        {
          id: "security",
          heading: "9. Data Security",
          body: (
            <p>
              We use reasonable technical and organizational measures to protect information we
              handle, including encryption in transit (HTTPS) and automatic deletion of any
              server-processed files. However, no method of transmission or storage is 100%
              secure, and we cannot guarantee absolute security.
            </p>
          ),
        },
        {
          id: "international",
          heading: "10. International Users",
          body: (
            <p>
              If you access SnapyFile from outside our operating region, be aware that
              information may be processed in jurisdictions where our service providers operate,
              which may have different data protection laws than your home country.
            </p>
          ),
        },
        {
          id: "changes",
          heading: "11. Changes to This Policy",
          body: (
            <p>
              We may update this Privacy Policy from time to time. We will post the updated
              version on this page with a revised "Last updated" date. Continued use of the
              Service after changes constitutes acceptance of the updated policy.
            </p>
          ),
        },
        {
          id: "contact",
          heading: "12. Contact Us",
          body: (
            <p>
              If you have questions about this Privacy Policy or how we handle information,
              contact us at{" "}
              <a href="mailto:snapyfile@gmail.com" className="text-coral hover:underline">
                snapyfile@gmail.com
              </a>
              .
            </p>
          ),
        },
      ]}
    />
  );
}
