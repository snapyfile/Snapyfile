import { createFileRoute } from "@tanstack/react-router";
import { toolHead } from "../lib/tool-seo";
import { API_BASE } from "../lib/tools";
import { PasswordField, PdfActionTool } from "../components/PdfActionTool";

export const Route = createFileRoute("/_site/tools/unlock-pdf")({
  head: () => toolHead("unlock-pdf"),
  component: () => (
    <PdfActionTool
      title="Unlock PDF"
      description="Remove the password from a protected PDF so you can view and edit it freely."
      icon="lock_open"
      actionLabel="Unlock PDF"
      endpoint={`${API_BASE}/api/unlock-pdf`}
      validate={(fd) => {
        const pw = String(fd.get("password") ?? "");
        if (!pw) return "Please enter the PDF password.";
        return null;
      }}
      extras={
        <PasswordField
          name="password"
          label="Enter PDF password"
          placeholder="PDF password"
          required
          autoComplete="current-password"
        />
      }
    />
  ),
});
