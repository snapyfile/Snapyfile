import { createFileRoute } from "@tanstack/react-router";
import { toolHead } from "../lib/tool-seo";
import { QrCodeTool } from "../components/QrCodeTool";

export const Route = createFileRoute("/_site/tools/qr-code-generator")({
  head: () => toolHead("qr-code-generator"),
  component: QrCodeTool,
});
