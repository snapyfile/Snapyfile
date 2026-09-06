import type { ToolSeo } from "../../lib/tool-seo-types";

export const mergePdf: ToolSeo = {
  slug: "merge-pdf",
  seoTitle: "Merge PDF Files Online | SnapyFile",
  metaDescription:
    "Combine multiple PDF files into one document in the order you choose. Fast, free, and no software installation required.",
  intro: [
    "SnapyFile's Merge PDF tool combines multiple PDF files into a single document, letting you arrange pages in whatever order makes sense before downloading the result. It's a quick way to consolidate scattered files into one organized document.",
    "Students merging chapter scans into one thesis, businesses combining contracts and appendices, and freelancers assembling client deliverables all use this tool regularly. Rather than juggling separate attachments, you get one clean file that's easier to send and store.",
  ],
  steps: [
    "Upload the PDF files you want to combine.",
    "Arrange the files in your preferred order by dragging them.",
    "Click merge to combine the documents.",
    "Preview the merged PDF to confirm the order is correct.",
    "Download the single combined PDF file.",
  ],
  features: [
    "Combine two or more PDFs into one file",
    "Drag-and-drop reordering before merging",
    "Preserves original formatting of each file",
    "No page limit for most standard documents",
    "Fast processing even with several files",
    "No installation or account required",
    "Works on desktop and mobile browsers",
    "Clean, single-file output ready to share",
  ],
  why: [
    "Merging PDFs is useful whenever information is spread across multiple files but needs to be reviewed or sent as one document. Businesses use it to combine cover letters, contracts, and appendices, while students consolidate research papers or scanned assignments into a single submission.",
    "Lawyers and freelancers also benefit from merging case documents or client deliverables into one organized file, making it easier to share and reference without sending numerous separate attachments.",
  ],
  useCases: [
    "Combining a cover letter with a resume into one file",
    "Merging scanned chapters into a complete document",
    "Consolidating contracts and their appendices",
    "Joining multiple invoices into a single report",
    "Assembling a portfolio from separate PDF samples",
    "Combining meeting agendas and supporting documents",
  ],
  formats: [{ input: "PDF", output: "PDF" }],
  faqs: [
    {
      q: "How many PDFs can I merge at once?",
      a: "You can merge multiple files together; most typical use cases of a handful of documents work smoothly.",
    },
    {
      q: "Can I reorder pages before merging?",
      a: "Yes, you can arrange the order of the uploaded files before combining them.",
    },
    {
      q: "Will the formatting of each file stay the same?",
      a: "Yes, each original PDF's formatting and content is preserved within the merged file.",
    },
    {
      q: "Do the files need to be the same size or orientation?",
      a: "No, you can merge files with different page sizes or orientations.",
    },
    {
      q: "Is there a file size limit for merging?",
      a: "Standard document sizes merge without issue; very large combined files may take a bit longer.",
    },
    {
      q: "Can I merge password-protected PDFs?",
      a: "You'll need to unlock protected files first so they can be read and combined.",
    },
    {
      q: "What happens to bookmarks or metadata?",
      a: "Basic content is preserved, though bookmarks from individual files may not carry over.",
    },
    {
      q: "Is my data kept after merging?",
      a: "Files are processed over a secure connection and are not retained after the merge completes.",
    },
    {
      q: "Can I merge scanned and digital PDFs together?",
      a: "Yes, you can combine any mix of scanned and digitally created PDF files.",
    },
  ],
  related: ["split-pdf", "organize-pdf", "compress-pdf", "extract-pages", "remove-pages"],
  cta: "Combine your PDF files into one document in just a few clicks.",
};
