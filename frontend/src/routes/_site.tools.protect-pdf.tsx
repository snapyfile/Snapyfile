import { createFileRoute } from "@tanstack/react-router";
import { toolHead } from "../lib/tool-seo";
import { API_BASE } from "../lib/tools";
import { PasswordField, PdfActionTool } from "../components/PdfActionTool";

export const Route = createFileRoute("/_site/tools/protect-pdf")({
  head: () => toolHead("protect-pdf"),
  component: ProtectPdfPage,
});

function ProtectPdfPage() {
  return (
    <PdfActionTool
      title="Protect PDF"
      description="Add a password to your PDF so only people you trust can open it."
      icon="lock"
      actionLabel="Protect PDF"
      endpoint={`${API_BASE}/api/protect-pdf`}
      validate={(fd) => {
        const pw = String(fd.get("password") ?? "");
        const confirm = String(fd.get("confirm_password") ?? "");
        if (!pw) return "Please set a password.";
        if (pw !== confirm) return "Passwords do not match.";
        return null;
      }}
      extras={
        <>
          <PasswordField
            name="password"
            label="Set password"
            placeholder="Choose a strong password"
            required
            autoComplete="new-password"
          />
          <PasswordField
            name="confirm_password"
            label="Confirm password"
            placeholder="Repeat the password"
            required
            autoComplete="new-password"
          />
        </>
      }
    />
  );
}
