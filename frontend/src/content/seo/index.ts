import { wordToPdf } from "./word-to-pdf";
import { pdfToWord } from "./pdf-to-word";
import { excelToPdf } from "./excel-to-pdf";
import { pdfToExcel } from "./pdf-to-excel";
import { mergePdf } from "./merge-pdf";
import { splitPdf } from "./split-pdf";
import { compressPdf } from "./compress-pdf";
import { unlockPdf } from "./unlock-pdf";
import { protectPdf } from "./protect-pdf";
import { watermarkPdf } from "./watermark-pdf";
import { chatWithPdf } from "./chat-with-pdf";
import { qrCodeGenerator } from "./qr-code-generator";
import { imageToPdf } from "./image-to-pdf";
import { pdfToImage } from "./pdf-to-image";
import { compressImage } from "./compress-image";
import { upscaleImage } from "./upscale-image";
import { pptToPdf } from "./ppt-to-pdf";
import { pdfToPpt } from "./pdf-to-ppt";
import { removePages } from "./remove-pages";
import { organizePdf } from "./organize-pdf";
import { extractPages } from "./extract-pages";
import { repairPdf } from "./repair-pdf";
import { htmlToPdf } from "./html-to-pdf";
import { pageNumbers } from "./page-numbers";
import { cropPdf } from "./crop-pdf";
import { translatePdf } from "./translate-pdf";
import { pdfToMarkdown } from "./pdf-to-markdown";
import { redactPdf } from "./redact-pdf";
import { scanPdf } from "./scan-pdf";

import type { ToolSeo } from "../../lib/tool-seo-types";

export const SEO_CONTENT: Record<string, ToolSeo> = {
  "word-to-pdf": wordToPdf,
  "pdf-to-word": pdfToWord,
  "excel-to-pdf": excelToPdf,
  "pdf-to-excel": pdfToExcel,
  "merge-pdf": mergePdf,
  "split-pdf": splitPdf,
  "compress-pdf": compressPdf,
  "unlock-pdf": unlockPdf,
  "protect-pdf": protectPdf,
  "watermark-pdf": watermarkPdf,
  "chat-with-pdf": chatWithPdf,
  "qr-code-generator": qrCodeGenerator,
  "image-to-pdf": imageToPdf,
  "pdf-to-image": pdfToImage,
  "compress-image": compressImage,
  "upscale-image": upscaleImage,
  "ppt-to-pdf": pptToPdf,
  "pdf-to-ppt": pdfToPpt,
  "remove-pages": removePages,
  "organize-pdf": organizePdf,
  "extract-pages": extractPages,
  "repair-pdf": repairPdf,
  "html-to-pdf": htmlToPdf,
  "page-numbers": pageNumbers,
  "crop-pdf": cropPdf,
  "translate-pdf": translatePdf,
  "pdf-to-markdown": pdfToMarkdown,
  "redact-pdf": redactPdf,
  "scan-pdf": scanPdf,
};
