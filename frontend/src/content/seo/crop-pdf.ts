import type { ToolSeo } from "../../lib/tool-seo-types";

export const cropPdf: ToolSeo = {
  slug: "crop-pdf",
  seoTitle: "Crop PDF Pages Online | SnapyFile",
  metaDescription:
    "Crop margins or unwanted areas from PDF pages online. Adjust page size precisely and download your trimmed PDF instantly.",
  intro: [
    "SnapyFile's crop tool lets you trim margins, whitespace, or unwanted sections from PDF pages without needing design software. Adjust the crop area visually and apply it to a single page or the entire document at once.",
    "Designers preparing print-ready files, teachers formatting handouts, and businesses cleaning up scanned documents all use this tool to get tighter, more professional-looking PDFs. It works with any standard PDF and keeps the rest of the content intact.",
  ],
  steps: [
    "Upload the PDF you want to crop.",
    "Select the page or pages to adjust.",
    "Drag the crop handles to set the new page boundaries.",
    "Apply the crop to one page or all pages.",
    "Download your cropped PDF.",
  ],
  features: [
    "Visual crop selection with drag handles",
    "Apply cropping to a single page or the whole document",
    "Precise margin and boundary adjustment",
    "Works on scanned and digital PDFs alike",
    "No design software required",
    "Preview changes before downloading",
    "Keeps text and image quality intact",
  ],
  why: [
    "Cropping is essential when a PDF has excessive white space, uneven scanned margins, or content meant for a different paper size. Designers use it to prepare print-ready layouts, while businesses use it to standardize scanned forms and reports.",
    "Teachers and students often crop lecture slides or scanned textbook pages to remove distracting margins, and freelancers use it to fine-tune client deliverables before sending a final PDF.",
  ],
  useCases: [
    "Removing excess white margins from a scanned document",
    "Trimming a PDF to fit a specific print size",
    "Cleaning up unevenly scanned textbook or lecture pages",
    "Preparing a design proof with exact page dimensions",
    "Cropping out headers or footers before merging documents",
    "Adjusting a PDF exported from a slide deck for cleaner printing",
  ],
  formats: [{ input: "PDF", output: "Cropped PDF" }],
  faqs: [
    {
      q: "Can I crop just one page instead of the whole document?",
      a: "Yes, you can apply cropping to a single page or select multiple pages.",
    },
    {
      q: "Will cropping affect the resolution of my content?",
      a: "No, cropping only changes the page boundaries, not the image or text quality.",
    },
    {
      q: "Can I undo a crop after applying it?",
      a: "You can re-upload the original file to start over, since the tool works on a copy of your document.",
    },
    {
      q: "Does this work for scanned PDFs?",
      a: "Yes, scanned pages can be cropped the same way as digitally created ones.",
    },
    {
      q: "Can I set an exact crop size in measurements?",
      a: "You can adjust the crop area visually to match the dimensions you need.",
    },
    {
      q: "Is there a page limit for cropping?",
      a: "No strict limit, though very long documents may take a bit longer to process.",
    },
    {
      q: "Can I crop different pages to different sizes?",
      a: "Yes, you can adjust the crop area separately for different pages if needed.",
    },
    {
      q: "Do I need any software installed?",
      a: "No, the entire process happens in your browser.",
    },
    { q: "Is cropping free on SnapyFile?", a: "Yes, this tool is free to use." },
  ],
  related: ["organize-pdf", "extract-pages", "compress-pdf", "page-numbers", "remove-pages"],
  cta: "Trim your PDF pages precisely and download a cleaner document today.",
};
