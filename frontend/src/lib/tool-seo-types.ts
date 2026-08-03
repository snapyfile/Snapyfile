/** Shared shape for the SEO landing-page content that sits below each tool UI. */
export type ToolSeoFaq = { q: string; a: string };

export type ToolSeoFormat = { input: string; output: string };

export type ToolSeo = {
  slug: string;
  /** Page URL path, e.g. "/tools/merge-pdf". */
  path?: string;
  /** <= 60 characters. */
  seoTitle: string;
  /** <= 160 characters. */
  metaDescription: string;
  /** Section 1, 100-180 words total across 1-2 paragraphs. */
  intro: string[];
  /** Section 2, 4-6 numbered steps. */
  steps: string[];
  /** Section 3, key feature bullets. */
  features: string[];
  /** Section 4, why use this tool, 1-2 short paragraphs. */
  why: string[];
  /** Section 5, common use cases, unique per tool. */
  useCases: string[];
  /** Section 7, supported input/output formats. */
  formats: ToolSeoFormat[];
  /** Section 8, 8-10 unique FAQs. */
  faqs: ToolSeoFaq[];
  /** Section 9, related tool slugs (4-8). */
  related: string[];
  /** Section 10, one-line closing call to action. */
  cta: string;
};
