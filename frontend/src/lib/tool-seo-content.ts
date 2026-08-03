import type { ToolSeo } from "./tool-seo-types";
import { SEO_CONTENT } from "../content/seo";

/** Full SEO landing copy. Only imported by the lazily-loaded ToolSeoContent component. */
export function getToolSeo(slug: string): ToolSeo | undefined {
  return SEO_CONTENT[slug];
}
