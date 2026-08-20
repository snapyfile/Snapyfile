import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "../components/LegalPage";
import { absoluteUrl } from "../lib/seo-constants";
import ogImagePath from "../assets/header-logo.webp?url";

export const Route = createFileRoute("/_site/privacy-policy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy | SnapyFile" },
      {
        name: "description",
        content:
          "How SnapyFile collects, uses, and protects your data. Files are processed server-side and deleted immediately after.",
      },
      { property: "og:title", content: "Privacy Policy | SnapyFile" },
      {
        property: "og:description",
        content: "How SnapyFile handles your files and personal data.",
      },
      { property: "og:url", content: absoluteUrl("/privacy-policy") },
      { property: "og:image", content: absoluteUrl(ogImagePath) },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: absoluteUrl(ogImagePath) },
    ],
    links: [{ rel: "canonical", href: absoluteUrl("/privacy-policy") }],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      lastUpdated="August 7, 2026"
      intro={
        <>
          SnapyFile ("we," "us," or "our"). This Privacy Policy explains what information we collect
          when you use SnapyFile (the "Service"), how we use it, and the rights you have. By using
          SnapyFile, you agree to the practices described in this policy. If you do not agree,
          please do not use the Service.
        </>
      }
      sections={[
        {
          id: "short-version",
          heading: "1. The Short Version",
          body: (
            <p>
              SnapyFile is a free, no account file conversion and editing tool. When you use a tool,
              your file is uploaded to our server only for the moment it takes to complete the
              operation you requested, then it is permanently deleted, typically within seconds. We
              do not use a database to store your files, we do not build a backup of them, and we do
              not read or inspect their contents except where a specific tool (Chat with PDF,
              Translate PDF) requires reading text to perform the exact function you asked for. We
              do not sell your data, and we do not currently use cookies, analytics, or advertising
              on this site.
            </p>
          ),
        },
        {
          id: "information-we-collect",
          heading: "2. Information We Collect",
          body: (
            <>
              <h3 className="font-headline-md text-navy mt-2 mb-1">2.1 Files You Upload</h3>
              <p>When you use any SnapyFile tool, your file is:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>
                  Uploaded to our server and saved temporarily in a private, randomly named folder
                </li>
                <li>
                  Processed using the specific operation you requested (for example, merging,
                  compressing, converting, or watermarking)
                </li>
                <li>Returned to you as a download</li>
                <li>
                  Permanently deleted from our server immediately afterward, typically within
                  seconds, whether the operation succeeds or fails
                </li>
              </ul>
              <p>
                We do not store, review, copy, back up, or retain your files after processing
                completes. We do not use your files for any purpose other than performing the
                operation you requested, and we do not use your file content to train any AI model.
              </p>
              <p>
                <strong>Exception, Chat with PDF and Translate PDF:</strong> these two tools work by
                reading the text content of your document in order to answer your question or
                produce a translation. For these tools only, the extracted text is sent to Google's
                Gemini API (a third party AI service) to generate the response. See Section 5 for
                details on this transfer. No other SnapyFile tool reads or inspects your file's
                content.
              </p>

              <h3 className="font-headline-md text-navy mt-4 mb-1">
                2.2 Information You Provide to Us
              </h3>
              <p>
                If you contact us through our Contact form, the information you submit, typically
                your name, email address, and message content, is stored in our database and
                reviewed by our team through an internal admin dashboard so that we can respond to
                you. If you email us directly, we receive whatever information you choose to include
                in that email. Either way, we use this information only to respond to your inquiry
                and do not use it for marketing without your separate consent, and it is not visible
                to other users of the Service.
              </p>

              <h3 className="font-headline-md text-navy mt-4 mb-1">
                2.3 Automatically Collected Technical Information
              </h3>
              <p>
                Like any web service, our hosting provider automatically logs basic technical
                information with each request, which may include your IP address, browser type,
                device type, and the page or endpoint accessed. This is standard server log data
                used for security, abuse prevention, and diagnosing technical issues. It is not run
                through any analytics platform.
              </p>

              <h3 className="font-headline-md text-navy mt-4 mb-1">
                2.4 Cookies and Similar Technologies
              </h3>
              <p>
                We do not currently use cookies, analytics tools, or advertising technologies on
                SnapyFile. If this changes in the future, we will update this Privacy Policy in
                advance and, where required by applicable law, request your consent first.
              </p>
            </>
          ),
        },
        {
          id: "how-we-use",
          heading: "3. How We Use Information",
          body: (
            <>
              <p>We use the limited information described above to:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Operate, maintain, and secure the Service</li>
                <li>Perform the specific file operation you request</li>
                <li>Respond to inquiries submitted through our Contact form</li>
                <li>Diagnose technical issues and monitor server performance</li>
                <li>Comply with applicable legal obligations</li>
              </ul>
              <p>
                We do not sell your personal information or your document content to any third
                party, and we do not use your document content for advertising or AI training
                purposes.
              </p>
            </>
          ),
        },
        {
          id: "legal-basis",
          heading: "4. Legal Basis for Processing (EEA/UK Users)",
          body: (
            <>
              <p>
                If you are located in the European Economic Area or the United Kingdom, our legal
                basis for processing your information is:
              </p>
              <ul className="list-disc pl-6 space-y-1">
                <li>
                  <strong>Performance of a contract:</strong> processing your file is necessary to
                  provide the specific tool or service you requested
                </li>
                <li>
                  <strong>Legitimate interests:</strong> for basic security logging, abuse
                  prevention, and service diagnostics, provided these interests are not overridden
                  by your rights
                </li>
                <li>
                  <strong>Consent:</strong> where we introduce any future feature (such as cookies
                  or analytics) that legally requires your consent, which we will request separately
                  at that time
                </li>
              </ul>
            </>
          ),
        },
        {
          id: "third-parties",
          heading: "5. Third Party Service Providers",
          body: (
            <>
              <p>We rely on a small number of third party providers to operate the Service:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>
                  <strong>Hosting:</strong> our website and backend are hosted on Render. Render
                  processes technical and connection data as part of delivering the Service; see
                  Render's Privacy Policy for details.
                </li>
                <li>
                  <strong>AI processing (Chat with PDF, Translate PDF only):</strong> for these two
                  tools, the text extracted from your document is sent to Google's Gemini API to
                  generate the requested answer or translation. This is the only scenario in which
                  your document content is shared with a third party. See Google's Privacy Policy
                  for how Google handles data submitted to its APIs.
                </li>
                <li>
                  <strong>Database (Contact form submissions):</strong> information you submit
                  through our Contact form is stored using Supabase, a database provider, so our
                  team can review and respond to it via an internal admin dashboard. See Supabase's
                  Privacy Policy for details.
                </li>
              </ul>
              <p>
                We do not currently use any analytics or advertising services. Should this change,
                we will update this section in advance.
              </p>
              <p>
                We select providers that maintain reasonable security and privacy standards, but
                each provider is responsible for its own practices, and we encourage you to review
                their policies independently.
              </p>
            </>
          ),
        },
        {
          id: "international",
          heading: "6. International Data Transfers",
          body: (
            <p>
              Because our service providers (including Render and Google) may process data in
              countries other than your own, your information may be transferred to, stored, and
              processed in jurisdictions with different data protection laws than your home country.
              Where required, we rely on our providers' own compliance mechanisms (such as Standard
              Contractual Clauses) for these transfers.
            </p>
          ),
        },
        {
          id: "retention",
          heading: "7. Data Retention",
          body: (
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <strong>Uploaded and processed files:</strong> automatically deleted from our
                server, typically within seconds of your download completing, whether the operation
                succeeds or fails. We do not use a database to store your files and do not keep
                backups.
              </li>
              <li>
                <strong>Chat with PDF and Translate PDF text sent to Google:</strong> governed by
                Google's own data handling and retention practices for its API products; we do not
                separately retain a copy on our end after the response is returned to you.
              </li>
              <li>
                <strong>Contact form submissions:</strong> retained only as long as reasonably
                necessary to respond to and resolve your inquiry, after which they may be deleted.
              </li>
              <li>
                <strong>Basic server logs:</strong> retained only as long as necessary for security
                and diagnostic purposes, then routinely purged or aggregated.
              </li>
            </ul>
          ),
        },
        {
          id: "security",
          heading: "8. Data Security",
          body: (
            <>
              <p>
                We use HTTPS encryption for all data transmitted between your browser and our
                servers. Uploaded files are processed in temporary, isolated storage on our server
                and deleted immediately after processing. Because files are not retained beyond that
                short window, we do not separately encrypt them at rest.
              </p>
              <p>
                We use reasonable technical and organizational measures appropriate to a free, no
                account service to protect the limited information we handle. However, no method of
                transmission or storage over the internet is 100% secure, and we cannot guarantee
                absolute security. You use the Service at your own risk with respect to matters
                outside our reasonable control.
              </p>
            </>
          ),
        },
        {
          id: "your-rights",
          heading: "9. Your Rights and Choices",
          body: (
            <>
              <p>
                Depending on your location, you may have rights under laws such as the GDPR (EU/UK),
                CCPA/CPRA (California), or similar frameworks, including the right to:
              </p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Know what information we hold about you</li>
                <li>Request access to, correction of, or deletion of your information</li>
                <li>Object to or restrict certain processing</li>
                <li>Data portability, where applicable</li>
                <li>
                  Opt out of the sale or sharing of personal information (we do not sell personal
                  information)
                </li>
                <li>Lodge a complaint with your local data protection authority</li>
              </ul>
              <p>
                Because we do not retain your file content after processing (except where Section 5
                applies) and do not require an account, most requests can typically be resolved by
                confirming we hold no such data. To exercise any of these rights, contact us at{" "}
                <a href="mailto:snapyfile@gmail.com" className="text-coral hover:underline">
                  snapyfile@gmail.com
                </a>
                .
              </p>
            </>
          ),
        },
        {
          id: "children",
          heading: "10. Children's Privacy",
          body: (
            <p>
              SnapyFile is not directed to children under 13 (or the relevant age of digital consent
              in your jurisdiction), and we do not knowingly collect personal information from
              children. If you believe a child has provided us with personal information, please
              contact us and we will take appropriate steps to delete it.
            </p>
          ),
        },
        {
          id: "changes",
          heading: "11. Changes to This Policy",
          body: (
            <p>
              We may update this Privacy Policy from time to time to reflect changes in our
              practices, the Service, or applicable law. Material changes will be reflected by an
              updated "Last Updated" date at the top of this page, and where appropriate, we will
              provide additional notice. Continued use of the Service after changes take effect
              constitutes acceptance of the updated policy.
            </p>
          ),
        },
        {
          id: "contact",
          heading: "12. Contact Us",
          body: (
            <p>
              If you have questions about this Privacy Policy or how we handle information, contact
              us at{" "}
              <a href="mailto:snapyfile@gmail.com" className="text-coral hover:underline">
                snapyfile@gmail.com
              </a>
              .
              <br />
              Business: SnapyFile
            </p>
          ),
        },
      ]}
    />
  );
}
