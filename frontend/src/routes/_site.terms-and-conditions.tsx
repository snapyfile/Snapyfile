import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "../components/LegalPage";

export const Route = createFileRoute("/_site/terms-and-conditions")({
  head: () => ({
    meta: [
      { title: "Terms & Conditions | SnapyFile" },
      {
        name: "description",
        content:
          "The terms that govern your use of SnapyFile's free, browser-based PDF tools.",
      },
      { property: "og:title", content: "Terms & Conditions | SnapyFile" },
      {
        property: "og:description",
        content: "Terms of use for SnapyFile.",
      },
    ],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <LegalPage
      title="Terms and Conditions"
      lastUpdated="July 14, 2026"
      intro={
        <>
          Please read these Terms and Conditions ("Terms") carefully before using{" "}
          <strong>SnapyFile</strong> (the "Service"), operated at snapyfile.com ("we," "us," or
          "our"). By accessing or using the Service, you agree to be bound by these Terms. If
          you do not agree, please do not use the Service.
        </>
      }
      sections={[
        {
          id: "description",
          heading: "1. Description of Service",
          body: (
            <>
              <p>
                SnapyFile provides free, web-based tools for working with PDF files, including
                but not limited to merging, splitting, rotating, compressing, watermarking,
                password protection, format conversion, and metadata editing ("Tools"). Most
                Tools process files directly in your browser; some may involve temporary
                server-side processing, as indicated on the relevant tool page.
              </p>
              <p>We may add, modify, or remove Tools and features at any time without prior notice.</p>
            </>
          ),
        },
        {
          id: "no-account",
          heading: "2. No Account Required",
          body: (
            <p>
              SnapyFile does not require you to create an account to use the Tools. As a result,
              we do not maintain user profiles, saved histories, or login credentials.
            </p>
          ),
        },
        {
          id: "acceptable-use",
          heading: "3. Acceptable Use",
          body: (
            <>
              <p>
                You agree to use SnapyFile only for lawful purposes. You agree <strong>not</strong>{" "}
                to use the Service to:
              </p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Upload, process, or distribute files that are illegal, infringing, defamatory, obscene, or that you do not have the right to use</li>
                <li>Attempt to reverse-engineer, decompile, or disassemble any part of the Service</li>
                <li>Interfere with or disrupt the Service, its servers, or networks (including via malware, excessive automated requests, or denial-of-service attempts)</li>
                <li>Use automated scripts or bots to scrape, bulk-process, or abuse the Service in a way that degrades performance for other users</li>
                <li>Violate any applicable local, state, national, or international law</li>
              </ul>
              <p>
                We reserve the right to restrict or block access to the Service for anyone who
                violates these Terms.
              </p>
            </>
          ),
        },
        {
          id: "your-content",
          heading: "4. Your Content and Files",
          body: (
            <ul className="list-disc pl-6 space-y-2">
              <li><strong>You retain full ownership</strong> of any files you process using SnapyFile.</li>
              <li>For client-side Tools, your files are processed locally in your browser and are not transmitted to or stored on our servers.</li>
              <li>For any Tool that requires temporary server-side processing, files are automatically deleted after processing, as described in our Privacy Policy.</li>
              <li>
                You are solely responsible for ensuring you have the legal right to upload and
                process any file you submit to the Service, and for maintaining your own
                backups. <strong>We are not responsible for any loss, corruption, or unauthorized
                disclosure of files you process using the Service.</strong>
              </li>
            </ul>
          ),
        },
        {
          id: "ip",
          heading: "5. Intellectual Property",
          body: (
            <p>
              The Service, including its design, logo, branding, code, and content (excluding
              your files), is owned by SnapyFile and protected by applicable intellectual
              property laws. You may not copy, modify, distribute, or create derivative works
              based on the Service without our prior written consent.
            </p>
          ),
        },
        {
          id: "advertising",
          heading: "6. Advertising and Third-Party Links",
          body: (
            <p>
              The Service is supported by advertising, including through Google AdSense and
              potentially other advertising partners. The Service may also contain links to
              third-party websites or services. We are not responsible for the content, accuracy,
              or practices of any third-party sites or advertisers, and their inclusion does not
              imply endorsement.
            </p>
          ),
        },
        {
          id: "disclaimer",
          heading: "7. Disclaimer of Warranties",
          body: (
            <>
              <p>
                THE SERVICE IS PROVIDED <strong>"AS IS"</strong> AND <strong>"AS AVAILABLE,"</strong>{" "}
                WITHOUT WARRANTIES OF ANY KIND, WHETHER EXPRESS OR IMPLIED, INCLUDING BUT NOT
                LIMITED TO IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR
                PURPOSE, NON-INFRINGEMENT, OR THAT THE SERVICE WILL BE UNINTERRUPTED, ERROR-FREE,
                OR SECURE.
              </p>
              <p>We do not guarantee that:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Any Tool will produce a specific result or be suitable for your specific purpose</li>
                <li>The Service will be available at all times without interruption</li>
                <li>Files processed will always retain 100% of their original formatting, quality, or integrity</li>
              </ul>
            </>
          ),
        },
        {
          id: "liability",
          heading: "8. Limitation of Liability",
          body: (
            <>
              <p>
                TO THE FULLEST EXTENT PERMITTED BY LAW, SNAPYFILE AND ITS OPERATORS, EMPLOYEES,
                AND AFFILIATES SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL,
                CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR ANY LOSS OF DATA, PROFITS, OR BUSINESS
                OPPORTUNITIES, ARISING OUT OF OR RELATED TO YOUR USE OF (OR INABILITY TO USE) THE
                SERVICE, EVEN IF WE HAVE BEEN ADVISED OF THE POSSIBILITY OF SUCH DAMAGES.
              </p>
              <p>
                Our total liability for any claim arising from your use of the Service shall not
                exceed the amount you paid us in the past 12 months (which is $0 for a free
                service).
              </p>
              <p>
                Some jurisdictions do not allow certain limitations of liability, so some of the
                above limitations may not apply to you.
              </p>
            </>
          ),
        },
        {
          id: "indemnification",
          heading: "9. Indemnification",
          body: (
            <p>
              You agree to indemnify and hold harmless SnapyFile and its operators from any
              claims, damages, losses, or expenses (including reasonable legal fees) arising from
              your use of the Service, your violation of these Terms, or your violation of any
              rights of a third party.
            </p>
          ),
        },
        {
          id: "availability",
          heading: "10. Service Availability and Modifications",
          body: (
            <p>
              We may modify, suspend, or discontinue the Service (or any part of it), temporarily
              or permanently, at any time without notice or liability. We are not liable to you
              or any third party for any such modification, suspension, or discontinuation.
            </p>
          ),
        },
        {
          id: "governing-law",
          heading: "11. Governing Law",
          body: (
            <p>
              These Terms shall be governed by and construed in accordance with the laws of
              India, without regard to its conflict of law principles. Any disputes arising
              under these Terms shall be subject to the exclusive jurisdiction of the courts
              located in India.
            </p>
          ),
        },
        {
          id: "changes",
          heading: "12. Changes to These Terms",
          body: (
            <p>
              We may update these Terms from time to time. Updated versions will be posted on
              this page with a revised "Last updated" date. Your continued use of the Service
              after changes are posted constitutes your acceptance of the revised Terms.
            </p>
          ),
        },
        {
          id: "severability",
          heading: "13. Severability",
          body: (
            <p>
              If any provision of these Terms is found to be unenforceable or invalid, that
              provision will be limited or eliminated to the minimum extent necessary, and the
              remaining provisions will remain in full force and effect.
            </p>
          ),
        },
        {
          id: "contact",
          heading: "14. Contact Us",
          body: (
            <p>
              If you have any questions about these Terms, please contact us at{" "}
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
