import type { ToolSeo } from "../../lib/tool-seo-types";

export const scanPdf: ToolSeo = {
  slug: "scan-pdf",
  seoTitle: "OCR Scanned PDF to Searchable Text | SnapyFile",
  metaDescription:
    "Convert scanned PDF images into searchable, selectable text with OCR. Perfect for archives, research, and digitizing paper documents.",
  intro: [
    "SnapyFile's scan-pdf tool applies OCR (optical character recognition) to scanned PDFs, turning flat page images into documents with selectable, searchable, and copyable text. This is essential for anyone who has digitized paper documents but still needs to search, edit, or extract information from them.",
    "It's widely used by students digitizing textbooks, businesses archiving paper records, and researchers processing scanned reports. Upload a scanned PDF and receive back a version where the text layer works like a normal digital document.",
  ],
  steps: [
    "Upload the scanned PDF you want to process.",
    "Select the language of the document for accurate recognition.",
    "Let SnapyFile run OCR to detect and layer the text.",
    "Review the searchable output for accuracy.",
    "Download the OCR-processed PDF.",
  ],
  features: [
    "Converts scanned images into searchable text",
    "Supports multiple languages for recognition",
    "Preserves original page layout and images",
    "Enables copy-paste from previously flat scans",
    "Improves accessibility for screen readers",
    "Works with multi-page scanned documents",
    "No specialized scanning software required",
  ],
  why: [
    "Scanned documents are just images until OCR adds a text layer, meaning you can't search, copy, or highlight anything in them by default. This tool bridges that gap so paper archives become as usable as digitally created files.",
    "Businesses digitizing old records, researchers working with scanned journal articles, and students converting printed textbook pages all rely on OCR to make their scanned files searchable and easier to work with.",
  ],
  useCases: [
    "Making an archive of scanned invoices searchable",
    "Digitizing old contracts for text-based search",
    "Converting scanned textbook chapters into searchable study material",
    "Enabling copy-paste from a scanned research paper",
    "Preparing scanned forms for text extraction",
    "Improving accessibility of scanned government documents",
  ],
  formats: [{ input: "Scanned PDF", output: "Searchable PDF" }],
  faqs: [
    {
      q: "What is OCR and why do I need it?",
      a: "OCR (optical character recognition) detects text within scanned images and adds a searchable, selectable text layer to the document.",
    },
    {
      q: "Will OCR work on handwritten text?",
      a: "OCR works best on printed text; handwriting recognition is less reliable and may produce errors.",
    },
    {
      q: "Can I search and copy text after processing?",
      a: "Yes, once OCR is applied you can search, highlight, and copy text just like in a native PDF.",
    },
    {
      q: "Does OCR support multiple languages?",
      a: "Yes, you can select the appropriate language before processing for better accuracy.",
    },
    {
      q: "Will the original scanned images be preserved?",
      a: "Yes, the visual layout stays the same; OCR only adds an invisible text layer behind it.",
    },
    {
      q: "How accurate is the text recognition?",
      a: "Accuracy depends on scan quality, but clear, well-lit scans typically produce very reliable results.",
    },
    {
      q: "Can I OCR a multi-page scanned document?",
      a: "Yes, the tool processes all pages in the uploaded PDF.",
    },
    {
      q: "Is this useful for accessibility purposes?",
      a: "Yes, adding a text layer makes documents readable by screen readers and assistive technology.",
    },
    {
      q: "What happens to my file after OCR processing?",
      a: "Files are processed over a secure connection and are not retained afterward.",
    },
  ],
  related: ["pdf-to-markdown", "pdf-to-word", "redact-pdf", "repair-pdf", "compress-pdf"],
  cta: "Make your scanned documents searchable with one-click OCR.",
};
