import type { ToolSeo } from "../../lib/tool-seo-types";

export const splitPdf: ToolSeo = {
  slug: "split-pdf",
  seoTitle: "Split PDF Files Online | SnapyFile",
  metaDescription:
    "Split a PDF into separate files by page range or individual pages. Quick, free, and no installation needed.",
  intro: [
    "SnapyFile's Split PDF tool breaks a large PDF into smaller files, whether you need individual pages separated or a document divided into specific ranges. It's a straightforward way to isolate the parts of a document you actually need.",
    "Teachers extracting single worksheets from a packet, businesses separating chapters of a report, and lawyers pulling out specific sections of a contract all rely on this tool. Instead of sending an entire document, you can share only the relevant pages.",
  ],
  steps: [
    "Upload the PDF file you want to split.",
    "Choose to split by page range or extract individual pages.",
    "Select the specific pages or ranges you need.",
    "Run the split and preview the resulting files.",
    "Download the separated PDF files individually or as a batch.",
  ],
  features: [
    "Split by custom page ranges",
    "Extract individual pages as separate files",
    "Preview pages before splitting",
    "Handles large multi-page documents",
    "No installation or account required",
    "Fast processing for most file sizes",
    "Works on desktop and mobile browsers",
    "Download results individually or together",
  ],
  why: [
    "Splitting a PDF is helpful whenever a document contains more information than a recipient actually needs. Teachers can distribute only relevant worksheets, and businesses can share a single section of a report without sending the entire file.",
    "Lawyers and administrators also use this tool to separate signed pages, exhibits, or specific clauses from lengthy contracts, making review and filing more efficient.",
  ],
  useCases: [
    "Extracting a single chapter from a lengthy report",
    "Separating signed pages from a contract",
    "Distributing individual worksheets from a packet",
    "Isolating an exhibit from a legal filing",
    "Breaking a scanned book into smaller sections",
    "Sharing only relevant pages of a manual",
  ],
  formats: [{ input: "PDF", output: "PDF" }],
  faqs: [
    {
      q: "Can I split by specific page numbers?",
      a: "Yes, you can define exact pages or ranges to extract from the document.",
    },
    {
      q: "Will splitting affect the original file?",
      a: "No, the original PDF stays unchanged; new files are created from the split.",
    },
    {
      q: "Can I split a PDF into single pages?",
      a: "Yes, you can extract every page as its own individual PDF file.",
    },
    {
      q: "Is there a limit on document length?",
      a: "Most standard-length PDFs split without issue; very long documents may take slightly longer.",
    },
    {
      q: "Can I download all split files at once?",
      a: "Yes, split results can be downloaded together for convenience.",
    },
    {
      q: "Does splitting preserve formatting?",
      a: "Yes, each resulting file keeps the original page formatting and content.",
    },
    {
      q: "Can I split password-protected PDFs?",
      a: "You'll need to unlock the file first before it can be split.",
    },
    {
      q: "What's the difference between split and extract pages?",
      a: "Split divides a document into multiple files, while extract pulls out specific pages into one new file.",
    },
    {
      q: "Is my file kept after splitting?",
      a: "Files are processed securely and are not retained once the split is complete.",
    },
  ],
  related: ["merge-pdf", "extract-pages", "remove-pages", "organize-pdf", "compress-pdf"],
  cta: "Split your PDF into exactly the pages you need in seconds.",
};
