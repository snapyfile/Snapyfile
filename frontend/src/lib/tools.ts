export type ToolConfig = {
  slug: string;
  title: string;
  description: string;
  cardDescription: string;
  icon: string;
  acceptExt: string[]; // e.g. [".docx"]
  acceptAttr: string; // for input accept attribute
  endpoint: string;
  outputExt: string;
  outputMime: string;
  actionLabel: string;
};

export const API_BASE = "https://snapyfile-backend.onrender.com";

export const TOOLS: ToolConfig[] = [
  {
    slug: "word-to-pdf",
    title: "Word to PDF",
    description: "Convert your Word documents to PDF instantly.",
    cardDescription: "Convert DOCX files to high-quality PDF.",
    icon: "description",
    acceptExt: [".docx"],
    acceptAttr: ".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    endpoint: `${API_BASE}/api/to-pdf`,
    outputExt: "pdf",
    outputMime: "application/pdf",
    actionLabel: "Convert to PDF",
  },
  {
    slug: "pdf-to-word",
    title: "PDF to Word",
    description: "Turn your PDF documents into editable Word files.",
    cardDescription: "Turn your PDF documents into editable Word files.",
    icon: "picture_as_pdf",
    acceptExt: [".pdf"],
    acceptAttr: ".pdf,application/pdf",
    endpoint: `${API_BASE}/api/to-word`,
    outputExt: "docx",
    outputMime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    actionLabel: "Convert to Word",
  },
  {
    slug: "excel-to-pdf",
    title: "Excel to PDF",
    description: "Convert XLSX spreadsheets into clean PDF reports.",
    cardDescription: "Convert XLS and XLSX sheets to PDF format.",
    icon: "table_chart",
    acceptExt: [".xlsx"],
    acceptAttr: ".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    endpoint: `${API_BASE}/api/from-excel`,
    outputExt: "pdf",
    outputMime: "application/pdf",
    actionLabel: "Convert to PDF",
  },
  {
    slug: "pdf-to-excel",
    title: "PDF to Excel",
    description: "Extract tables from PDFs directly into Excel spreadsheets.",
    cardDescription: "Extract data from PDFs into Excel spreadsheets.",
    icon: "grid_view",
    acceptExt: [".pdf"],
    acceptAttr: ".pdf,application/pdf",
    endpoint: `${API_BASE}/api/to-excel`,
    outputExt: "xlsx",
    outputMime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    actionLabel: "Convert to Excel",
  },
];

// Tools with custom UI/routes, shown in listings but not driven by ToolConverter.
export type CustomTool = {
  slug: string;
  title: string;
  cardDescription: string;
  description: string;
  icon: string;
};

export const CUSTOM_TOOLS: CustomTool[] = [
  {
    slug: "merge-pdf",
    title: "Merge PDF",
    cardDescription: "Combine multiple PDF files into a single document.",
    description: "Combine multiple PDFs into a single document, in the order you choose.",
    icon: "call_merge",
  },
  {
    slug: "split-pdf",
    title: "Split PDF",
    cardDescription: "Extract a range of pages from a PDF into a new file.",
    description: "Extract a range of pages from a PDF into a new file.",
    icon: "content_cut",
  },
  {
    slug: "compress-pdf",
    title: "Compress PDF",
    cardDescription: "Reduce PDF file size while maintaining quality.",
    description: "Shrink your PDF file size while keeping quality intact.",
    icon: "compress",
  },
  {
    slug: "unlock-pdf",
    title: "Unlock PDF",
    cardDescription: "Remove password protection from your PDF files.",
    description: "Remove password protection from your PDF files.",
    icon: "lock_open",
  },
  {
    slug: "protect-pdf",
    title: "Protect PDF",
    cardDescription: "Add a password to keep your PDF documents secure.",
    description: "Add a password to keep your PDF documents secure.",
    icon: "lock",
  },
  {
    slug: "watermark-pdf",
    title: "Watermark PDF",
    cardDescription: "Add a text or image watermark across every page.",
    description: "Add a text or image watermark across every page of your PDF.",
    icon: "branding_watermark",
  },
  {
    slug: "chat-with-pdf",
    title: "Chat with PDF",
    cardDescription: "Ask questions about your PDF and get instant answers.",
    description: "Upload a PDF and chat with it, ask questions, summarize, extract.",
    icon: "forum",
  },
  {
    slug: "qr-code-generator",
    title: "QR Code Generator",
    cardDescription: "Generate a QR code from any text or URL.",
    description: "Generate a QR code from any text or URL, downloadable as PNG.",
    icon: "qr_code_2",
  },
  {
    slug: "image-to-pdf",
    title: "Image to PDF",
    cardDescription: "Convert JPG, PNG, or WebP images into a PDF.",
    description: "Convert an image (JPG, PNG, WebP) into a single-page PDF.",
    icon: "image",
  },
  {
    slug: "pdf-to-image",
    title: "PDF to Image",
    cardDescription: "Turn every PDF page into an image file.",
    description: "Convert each page of a PDF into an image, delivered as a ZIP.",
    icon: "photo_library",
  },
  {
    slug: "compress-image",
    title: "Compress Image",
    cardDescription: "Shrink image file size while keeping quality.",
    description: "Reduce image file size without noticeable quality loss.",
    icon: "compress",
  },
  {
    slug: "upscale-image",
    title: "Upscale Image",
    cardDescription: "Increase image resolution with AI upscaling.",
    description: "Enlarge and enhance your images using AI-powered upscaling.",
    icon: "hd",
  },
  {
    slug: "ppt-to-pdf",
    title: "PowerPoint to PDF",
    cardDescription: "Convert PPT or PPTX slides into a PDF.",
    description: "Convert PowerPoint presentations (PPT / PPTX) into a shareable PDF.",
    icon: "slideshow",
  },
  {
    slug: "pdf-to-ppt",
    title: "PDF to PowerPoint",
    cardDescription: "Turn a PDF into editable PowerPoint slides.",
    description: "Convert a PDF into an editable PowerPoint (PPTX) presentation.",
    icon: "co_present",
  },
  {
    slug: "remove-pages",
    title: "Remove Pages",
    cardDescription: "Delete specific pages from a PDF.",
    description: "Remove one or more pages from a PDF document.",
    icon: "delete_sweep",
  },
  {
    slug: "organize-pdf",
    title: "Organize PDF",
    cardDescription: "Reorder pages inside a PDF.",
    description: "Rearrange the pages of a PDF into a new order.",
    icon: "reorder",
  },
  {
    slug: "extract-pages",
    title: "Extract Pages",
    cardDescription: "Pull out selected pages into a new PDF.",
    description: "Extract a range of pages from a PDF into a brand new file.",
    icon: "file_copy",
  },
  {
    slug: "repair-pdf",
    title: "Repair PDF",
    cardDescription: "Try to recover a damaged or corrupted PDF.",
    description: "Attempt to repair a damaged or corrupted PDF file.",
    icon: "build",
  },
  {
    slug: "html-to-pdf",
    title: "HTML to PDF",
    cardDescription: "Convert any web page URL into a PDF.",
    description: "Enter a web page URL and download a clean PDF version.",
    icon: "code",
  },
  {
    slug: "page-numbers",
    title: "Add Page Numbers",
    cardDescription: "Stamp page numbers onto every page.",
    description: "Add page numbers to your PDF in the position you choose.",
    icon: "pin",
  },
  {
    slug: "crop-pdf",
    title: "Crop PDF",
    cardDescription: "Trim margins from every page of a PDF.",
    description: "Crop consistent margins off each page of your PDF.",
    icon: "crop",
  },
  {
    slug: "translate-pdf",
    title: "Translate PDF",
    cardDescription: "Translate a PDF into another language.",
    description: "Translate the text of your PDF into a target language.",
    icon: "translate",
  },
  {
    slug: "pdf-to-markdown",
    title: "PDF to Markdown",
    cardDescription: "Convert a PDF into clean Markdown text.",
    description: "Extract structured text from a PDF as Markdown.",
    icon: "article",
  },
  {
    slug: "redact-pdf",
    title: "Redact PDF",
    cardDescription: "Hide sensitive words or phrases in a PDF.",
    description: "Permanently black out sensitive text inside your PDF.",
    icon: "visibility_off",
  },
  {
    slug: "scan-pdf",
    title: "Scan PDF (OCR)",
    cardDescription: "Make a scanned PDF searchable with OCR.",
    description: "Run OCR on a scanned PDF so the text becomes selectable and searchable.",
    icon: "document_scanner",
  },
];

export type AnyTool = (ToolConfig & { kind: "converter" }) | (CustomTool & { kind: "custom" });

export const ALL_TOOLS: AnyTool[] = [
  ...TOOLS.map((t) => ({ ...t, kind: "converter" as const })),
  ...CUSTOM_TOOLS.map((t) => ({ ...t, kind: "custom" as const })),
];

export function getTool(slug: string): ToolConfig | undefined {
  return TOOLS.find((t) => t.slug === slug);
}

// Temporarily disabled tools, shown on the Tools grid as "Coming Soon",
// hidden from the mega-menu and Popular Tools.
const COMING_SOON_SLUGS: readonly string[] = ["chat-with-pdf", "translate-pdf", "scan-pdf"];

export function isComingSoon(slug: string): boolean {
  return COMING_SOON_SLUGS.includes(slug);
}

export type ToolCategory = {
  id: string;
  name: string;
  icon: string; // material-symbols icon name
  slugs: string[];
};

export const TOOL_CATEGORIES: ToolCategory[] = [
  {
    id: "organize",
    name: "Organize PDF",
    icon: "description",
    slugs: [
      "merge-pdf",
      "split-pdf",
      "organize-pdf",
      "remove-pages",
      "extract-pages",
      "crop-pdf",
      "page-numbers",
    ],
  },
  {
    id: "optimize",
    name: "Optimize PDF",
    icon: "bolt",
    slugs: ["compress-pdf", "repair-pdf", "scan-pdf"],
  },
  {
    id: "to-pdf",
    name: "Convert to PDF",
    icon: "sync_alt",
    slugs: ["word-to-pdf", "excel-to-pdf", "ppt-to-pdf", "image-to-pdf", "html-to-pdf"],
  },
  {
    id: "from-pdf",
    name: "Convert from PDF",
    icon: "download",
    slugs: ["pdf-to-word", "pdf-to-excel", "pdf-to-ppt", "pdf-to-image", "pdf-to-markdown"],
  },
  {
    id: "secure",
    name: "Secure PDF",
    icon: "shield",
    slugs: ["protect-pdf", "unlock-pdf", "watermark-pdf", "redact-pdf"],
  },
  {
    id: "ai",
    name: "AI Tools",
    icon: "auto_awesome",
    slugs: ["chat-with-pdf", "translate-pdf"],
  },
  {
    id: "image",
    name: "Image Tools",
    icon: "image",
    slugs: ["compress-image", "upscale-image"],
  },
  {
    id: "utilities",
    name: "Utilities",
    icon: "build",
    slugs: ["qr-code-generator"],
  },
];

export function getCategorizedTools(): Array<{
  category: ToolCategory;
  tools: AnyTool[];
}> {
  const bySlug = new Map(ALL_TOOLS.map((t) => [t.slug, t]));
  const used = new Set<string>();
  const result = TOOL_CATEGORIES.map((category) => {
    const tools = category.slugs
      .map((slug) => {
        used.add(slug);
        return bySlug.get(slug);
      })
      .filter((t): t is AnyTool => Boolean(t));
    return { category, tools };
  });
  const leftovers = ALL_TOOLS.filter((t) => !used.has(t.slug));
  if (leftovers.length > 0) {
    const utils = result.find((r) => r.category.id === "utilities");
    if (utils) utils.tools.push(...leftovers);
  }
  return result;
}
