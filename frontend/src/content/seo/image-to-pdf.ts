import type { ToolSeo } from "../../lib/tool-seo-types";

export const imageToPdf: ToolSeo = {
  slug: "image-to-pdf",
  seoTitle: "Convert Image to PDF Online | SnapyFile",
  metaDescription:
    "Turn JPG, PNG, or WEBP images into a single PDF. Combine multiple photos into one document, in your chosen order.",
  intro: [
    "SnapyFile's image to PDF tool converts one or more images into a single, easy-to-share PDF document. It's useful for anyone turning scanned pages, photographed receipts, or design mockups into a standard file format that's easier to email, print, or archive.",
    "Upload JPG, PNG, or WEBP images, arrange them in the order you want, and combine them into one PDF. This is especially handy for students submitting photographed homework, businesses compiling receipts for expense reports, or anyone assembling a photo-based document without needing dedicated software.",
  ],
  steps: [
    "Upload one or more images (JPG, PNG, or WEBP).",
    "Arrange the images in your preferred order.",
    "Choose page orientation if needed.",
    'Click "Convert" to build the PDF.',
    "Download the combined PDF document.",
  ],
  features: [
    "Combines multiple images into a single PDF",
    "Supports JPG, PNG, and WEBP formats",
    "Lets you reorder images before conversion",
    "Keeps original image quality in the output",
    "Works with photos, scans, or screenshots",
    "No software installation required",
    "Fast conversion even for several images at once",
  ],
  why: [
    "Turning images into a PDF makes them easier to share, print, and store consistently across devices. Students photographing handwritten homework, businesses collecting scanned receipts, and freelancers compiling visual references all benefit from a single combined document instead of loose image files.",
    "Designers and marketers use this to package mockups or visual proofs into one file for client review, while teams archiving physical documents get a searchable, standardized format that's easier to file than individual images.",
  ],
  useCases: [
    "Combining scanned receipts into one PDF for an expense report",
    "Turning photographed homework pages into a single submission",
    "Compiling design mockups into a PDF for client review",
    "Converting a photographed contract into a shareable document",
    "Archiving printed documents as a searchable PDF",
    "Packaging event photos into a single downloadable file",
  ],
  formats: [
    { input: "JPG", output: "PDF" },
    { input: "PNG", output: "PDF" },
    { input: "WEBP", output: "PDF" },
  ],
  faqs: [
    {
      q: "Can I combine multiple images into one PDF?",
      a: "Yes, upload several images and they'll be merged into a single PDF in the order you choose.",
    },
    {
      q: "What image formats are supported?",
      a: "JPG, PNG, and WEBP images are all supported for conversion.",
    },
    {
      q: "Will the image quality be reduced?",
      a: "The tool preserves image quality during conversion, so your PDF looks as sharp as the original photos.",
    },
    {
      q: "Can I control the order of pages?",
      a: "Yes, you can reorder images before converting them into the final PDF.",
    },
    {
      q: "Can I convert just one image to PDF?",
      a: "Yes, a single image will produce a one-page PDF.",
    },
    {
      q: "Does this work with scanned documents?",
      a: "Yes, scanned images convert the same way as photos or screenshots.",
    },
    {
      q: "Is there a limit on the number of images?",
      a: "You can add several images at once; very large batches may take a bit longer to process.",
    },
    {
      q: "Are my images stored after conversion?",
      a: "Files are processed over HTTPS and are not retained after your session.",
    },
    {
      q: "Can I choose the page orientation?",
      a: "Yes, you can select portrait or landscape orientation before converting.",
    },
  ],
  related: ["pdf-to-image", "compress-image", "upscale-image", "merge-pdf", "html-to-pdf"],
  cta: "Turn your images into a shareable PDF right now.",
};
