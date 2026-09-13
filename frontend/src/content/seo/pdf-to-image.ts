import type { ToolSeo } from "../../lib/tool-seo-types";

export const pdfToImage: ToolSeo = {
  slug: "pdf-to-image",
  seoTitle: "Convert PDF to Image Online | SnapyFile",
  metaDescription:
    "Turn PDF pages into JPG or PNG images. Extract one page or the whole document as high-quality images ready to download.",
  intro: [
    "SnapyFile's PDF to image tool converts PDF pages into standalone JPG or PNG images, useful for anyone who needs to embed a page in a presentation, share a single page on social media, or extract a diagram or photo trapped inside a PDF.",
    "Upload your PDF, choose the pages you want, and download them as individual images. This is popular with designers pulling assets out of PDF exports, teachers sharing a single worksheet page, and businesses that need a quick image version of a document for a website or email.",
  ],
  steps: [
    "Upload the PDF you want to convert.",
    "Select the pages you want converted to images.",
    "Choose your output format, JPG or PNG.",
    'Click "Convert" to generate the images.',
    "Download the images individually or as a batch.",
  ],
  features: [
    "Converts PDF pages to JPG or PNG images",
    "Choose specific pages or convert the whole document",
    "Keeps image quality high for clear results",
    "Fast processing for multi-page PDFs",
    "Works with scanned and text-based PDFs alike",
    "No installation, runs entirely in the browser",
    "Download pages individually or in a batch",
  ],
  why: [
    "Sometimes a PDF isn't the right format for the job, a webpage needs an image, a slide deck needs a picture, or social media needs a single visual. Converting PDF pages to images solves this quickly without needing a screenshot tool or design software.",
    "Designers extracting a graphic from a PDF export, teachers sharing a single page of a worksheet, and marketers pulling a chart from a report all rely on this kind of conversion to reuse PDF content in image-based contexts.",
  ],
  useCases: [
    "Extracting a chart or diagram from a PDF report",
    "Sharing a single worksheet page as an image for students",
    "Turning a PDF flyer into an image for social media posting",
    "Pulling a signature page image out of a signed contract",
    "Creating thumbnail previews of PDF pages for a website",
    "Converting a scanned document page into an image for editing",
  ],
  formats: [
    { input: "PDF", output: "JPG" },
    { input: "PDF", output: "PNG" },
  ],
  faqs: [
    {
      q: "Can I convert just one page instead of the whole PDF?",
      a: "Yes, you can select specific pages to convert instead of the entire document.",
    },
    { q: "What image formats can I export to?", a: "You can export pages as JPG or PNG images." },
    {
      q: "Will the image quality match the PDF?",
      a: "Yes, pages are rendered at high quality to preserve text clarity and image detail.",
    },
    {
      q: "Can I convert a scanned PDF to images?",
      a: "Yes, scanned PDFs convert the same way as regular text-based PDFs.",
    },
    {
      q: "How do I download multiple pages at once?",
      a: "You can download converted pages individually or as a batch, depending on how many you select.",
    },
    {
      q: "Is there a limit on how many pages I can convert?",
      a: "You can convert as many pages as your PDF contains; very large documents may take a little longer.",
    },
    {
      q: "Are my files stored after conversion?",
      a: "Files are processed over HTTPS and are not retained after your session.",
    },
    {
      q: "Can I use the converted images commercially?",
      a: "Yes, the images are yours to use however you need, as long as you have rights to the original content.",
    },
    {
      q: "Does this work on mobile browsers?",
      a: "Yes, the tool works on any modern desktop or mobile browser.",
    },
  ],
  related: ["image-to-pdf", "compress-image", "upscale-image", "split-pdf", "extract-pages"],
  cta: "Convert your PDF pages into images in just a few clicks.",
};
