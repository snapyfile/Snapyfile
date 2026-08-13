export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  date: string;
  updatedDate?: string;
  readingTime: string;
  category: string;
  icon: string;
  /** The primary SnapyFile tool this article should drive users to. */
  primaryTool?: { slug: string; label: string };
  faqs?: { q: string; a: string }[];
  /** Paragraphs and headings that make up the article body. Inline tool
   * links use {{tool:slug|label}} syntax, rendered by the article page. */
  body: { heading?: string; paragraphs: string[]; bullets?: string[] }[];
};

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "how-to-merge-pdf-files-online",
    title: "How to merge PDF files online in seconds",
    description:
      "A short, practical guide to combining several PDFs into one clean document, without installing software or creating an account.",
    date: "2026-01-12",
    updatedDate: "2026-08-12",
    readingTime: "4 min read",
    category: "Guides",
    icon: "call_merge",
    primaryTool: { slug: "merge-pdf", label: "Merge PDFs Online" },
    faqs: [
      {
        q: "Is there a limit to how many PDFs I can merge at once?",
        a: "No fixed limit is enforced, but very large batches take longer to upload and process. For anything over a dozen files, it helps to merge in two smaller batches and combine those.",
      },
      {
        q: "Will merging change the page size or orientation of my documents?",
        a: "No. Each page keeps its original size and orientation, so a merged file can still contain a mix of portrait and landscape pages if the source files did.",
      },
      {
        q: "Do I need to create an account to merge PDFs?",
        a: "No. The tool works without sign-up, and files are processed and discarded automatically rather than tied to an account.",
      },
    ],
    body: [
      {
        paragraphs: [
          "Merging PDFs is one of those small tasks that shows up constantly: a scanned contract in three parts, an invoice and its receipt, a set of chapter exports that should really be one thesis. Doing it by hand in a desktop editor is slow, and most online tools bury the button under ads and sign-up walls.",
          "SnapyFile's {{tool:merge-pdf|Merge PDF tool}} takes the opposite approach, drop your files in, drag them into the order you want, and download a single combined PDF.",
        ],
      },
      {
        heading: "Step by step",
        paragraphs: [],
        bullets: [
          "Open the {{tool:merge-pdf|Merge PDF tool}} and drop in every PDF you want to combine.",
          "Drag the file cards to set the page order, the preview list reflects the final document.",
          "Remove anything you added by mistake with the small remove control on each card.",
          "Press Merge PDF and download the result.",
        ],
      },
      {
        heading: "Tips for a clean result",
        paragraphs: [
          "If a scanned file looks heavier than the rest, run it through {{tool:compress-pdf|Compress PDF}} first, merging happens after compression, so the final document stays small.",
          "If one source file has pages you don't need, use {{tool:remove-pages|Remove Pages}} before merging rather than editing the merged output afterwards. It keeps the page numbering predictable.",
        ],
      },
      {
        heading: "What happens to your files",
        paragraphs: [
          "Files are sent over HTTPS, processed, and discarded as soon as the merged document is returned. Nothing is written to long-term storage and there is no account attached to the request.",
        ],
      },
    ],
  },
  {
    slug: "compress-pdf-without-losing-quality",
    title: "How to compress a PDF without wrecking the quality",
    description:
      "Why PDFs get so large, which compression level to pick, and how to keep text sharp while cutting file size.",
    date: "2026-01-20",
    updatedDate: "2026-08-12",
    readingTime: "5 min read",
    category: "Guides",
    icon: "compress",
    primaryTool: { slug: "compress-pdf", label: "Compress Your PDF" },
    faqs: [
      {
        q: "Will compressing my PDF blur the text?",
        a: "No. Compression here targets embedded images, not text, since text in a PDF is stored as vector data or font references, not pixels. Text stays sharp at any compression level.",
      },
      {
        q: "What's the difference between Medium and Low compression?",
        a: "Medium keeps photographs recognizable at normal reading zoom; Low pushes image quality further down to prioritize the smallest possible file size, which is useful for archives rather than anything you'll print.",
      },
      {
        q: "Can I compress a PDF that's already been compressed once?",
        a: "You can, but expect a much smaller size reduction the second time, since most of the recoverable size was already removed on the first pass.",
      },
    ],
    body: [
      {
        paragraphs: [
          "Most oversized PDFs are oversized for one reason: images. A ten-page report with a handful of full-resolution photographs can easily be twenty times larger than the same report with sensibly sized images, and email attachment limits do not care about your deadline.",
        ],
      },
      {
        heading: "Choosing a compression level",
        paragraphs: [],
        bullets: [
          "High quality, best for documents you will print, or anything with fine diagrams and small type.",
          "Medium, the sensible default for email and portals. Text stays crisp; photographs lose detail you would need to zoom in to notice.",
          "Low, for archives and quick previews where the smallest possible file matters more than image fidelity.",
        ],
      },
      {
        heading: "When compression will not help",
        paragraphs: [
          "A PDF that is mostly vector text is already about as small as it gets. If compression barely changes the size, the weight is probably coming from embedded fonts or attachments rather than images, in that case, exporting a fresh PDF from the source document usually helps more.",
        ],
      },
      {
        heading: "Sending it somewhere specific?",
        paragraphs: [
          "If the reason you're compressing is a strict email attachment limit, the exact target size matters more than the quality slider, see how to compress a PDF for email for the numbers most providers actually enforce.",
        ],
      },
    ],
  },
  {
    slug: "protecting-pdfs-with-passwords",
    title: "Password-protecting a PDF: what it does and what it doesn't",
    description:
      "A plain-language look at PDF passwords, what they actually protect, when to use them, and how to avoid locking yourself out.",
    date: "2026-02-02",
    updatedDate: "2026-08-12",
    readingTime: "4 min read",
    category: "Security",
    icon: "lock",
    primaryTool: { slug: "protect-pdf", label: "Password Protect a PDF" },
    faqs: [
      {
        q: "Can I recover a password-protected PDF if I forget the password?",
        a: "No. PDF password encryption has no built-in recovery route, that's what makes it real encryption rather than a cosmetic lock. Always store the passphrase somewhere separate from the file itself.",
      },
      {
        q: "Does a PDF password stop someone from copying the text once it's open?",
        a: "Opening the file requires the password, but once someone has typed it in, they can select, copy, and re-share the content freely unless additional permission restrictions were also set.",
      },
      {
        q: "I have a password-protected PDF but don't need the password anymore, what now?",
        a: "Use {{tool:unlock-pdf|Unlock PDF}} with the existing password to produce a copy without encryption.",
      },
    ],
    body: [
      {
        paragraphs: [
          "Adding a password to a PDF encrypts its contents so it cannot be opened without the passphrase. That is genuinely useful for a payslip, a signed contract, or anything you are emailing to one specific person.",
        ],
      },
      {
        heading: "What it protects",
        paragraphs: [],
        bullets: [
          "Someone who intercepts the file, or finds it in a shared inbox, cannot read it.",
          "A misdirected email attachment is far less damaging.",
        ],
      },
      {
        heading: "What it does not protect",
        paragraphs: [],
        bullets: [
          "Anyone you give the password to can remove it, copy the text, or re-share the file.",
          "A weak, guessable password offers very little real protection.",
        ],
      },
      {
        heading: "Do not lose the password",
        paragraphs: [
          "There is no recovery route for an encrypted PDF. Store the passphrase in a password manager before you send the file, and send it through a different channel than the document itself.",
        ],
      },
    ],
  },
  {
    slug: "convert-word-to-pdf-the-right-way",
    title: "Converting Word to PDF the right way",
    description:
      "Keep fonts, spacing and page breaks exactly where you put them when turning a .docx into a shareable PDF.",
    date: "2026-03-04",
    updatedDate: "2026-08-12",
    readingTime: "4 min read",
    category: "Guides",
    icon: "description",
    primaryTool: { slug: "word-to-pdf", label: "Convert Word to PDF" },
    faqs: [
      {
        q: "Will my fonts look the same in the PDF as they do in Word?",
        a: "If the font is a common one (Calibri, Arial, Times New Roman and similar), yes. Unusual or custom fonts not installed on the converting machine get substituted with the closest match, which is why sticking to widely available fonts matters.",
      },
      {
        q: "Do tracked changes and comments carry over to the PDF?",
        a: "No, a PDF export reflects the document as it currently reads, not its edit history. Accept or resolve tracked changes in Word first if you don't want them visible.",
      },
    ],
    body: [
      {
        paragraphs: [
          "A Word document looks different on almost every machine it opens on: fonts get substituted, margins shift, and a table that fitted neatly on one page suddenly spills onto two. Converting to PDF freezes the layout so what you send is what the reader sees.",
        ],
      },
      {
        heading: "Before you convert",
        paragraphs: [],
        bullets: [
          "Use widely available fonts, or the converter will substitute the closest match.",
          "Check page breaks in the source document, the PDF keeps them exactly as they are.",
          "Compress large embedded photographs first if the document is being emailed.",
        ],
      },
      {
        heading: "After conversion",
        paragraphs: [
          "Skim the PDF once before sending. If a table or header looks wrong, the fix almost always belongs in the Word file rather than the PDF, re-export rather than patching the output.",
        ],
      },
      {
        heading: "Need to go the other way?",
        paragraphs: [
          "If you've received a PDF and need an editable version instead, see how to convert PDF to Word, the reverse direction has its own set of formatting quirks worth knowing about first.",
        ],
      },
    ],
  },
  {
    slug: "split-extract-or-remove-pages",
    title: "Split, extract or remove pages: which one do you need?",
    description:
      "Three tools that look similar and solve very different problems. Here's how to pick the right one first time.",
    date: "2026-04-18",
    updatedDate: "2026-08-12",
    readingTime: "3 min read",
    category: "Guides",
    icon: "content_cut",
    faqs: [
      {
        q: "Can I extract more than one page range at once?",
        a: "Yes, you can select multiple separate ranges (for example pages 1-3 and 7-9) and they'll come out as a single new PDF containing just those pages, in order.",
      },
      {
        q: "Does removing pages renumber the rest of the document?",
        a: "Only if the PDF uses automatic page numbering fields, static page numbers printed into the content stay as they were, which is why removing pages before adding page numbers avoids mismatches.",
      },
    ],
    body: [
      {
        paragraphs: [
          "Splitting, extracting and removing all rearrange pages, but they produce different results, and picking the wrong one usually means redoing the job.",
        ],
      },
      {
        heading: "The short version",
        paragraphs: [],
        bullets: [
          "{{tool:split-pdf|Split PDF}}, breaks one document into several separate files, useful for chapter or invoice batches.",
          "{{tool:extract-pages|Extract Pages}}, pulls a chosen range into a new PDF and leaves the original untouched.",
          "{{tool:remove-pages|Remove Pages}}, keeps one document but deletes the pages you no longer want.",
        ],
      },
      {
        heading: "A quick rule of thumb",
        paragraphs: [
          "If you want more files at the end, split. If you want one smaller file, remove. If you want a copy of just a section, extract.",
        ],
      },
    ],
  },
  {
    slug: "keeping-documents-private-online",
    title: "Keeping your documents private when using online tools",
    description:
      "What to look for in a browser-based file tool, and the habits that keep sensitive documents out of the wrong hands.",
    date: "2026-05-22",
    updatedDate: "2026-08-12",
    readingTime: "5 min read",
    category: "Security",
    icon: "shield",
    faqs: [
      {
        q: "Does SnapyFile store my files after processing?",
        a: "No. Files are processed and deleted from the server automatically once the result is returned to you, there's no database of uploaded files and no account tying files to your identity. See the Privacy Policy for the full detail.",
      },
    ],
    body: [
      {
        paragraphs: [
          "Online file tools are convenient, and most people upload payslips, contracts and ID scans to them without much thought. A little care goes a long way.",
        ],
      },
      {
        heading: "What to check",
        paragraphs: [],
        bullets: [
          "The connection is HTTPS, anything else means your file travels in the clear.",
          "The tool states plainly what happens to your file after processing.",
          "You are not asked to create an account just to convert a document.",
          "There is no requirement to grant access to a cloud drive.",
        ],
      },
      {
        heading: "Good habits",
        paragraphs: [
          "{{tool:redact-pdf|Redact}} before you share rather than after, once a document leaves your machine you cannot pull it back. For anything genuinely sensitive, {{tool:protect-pdf|add a password to the PDF}} and send the passphrase over a separate channel.",
        ],
      },
    ],
  },
  {
    slug: "compress-pdf-for-email",
    title: "How to Compress a PDF for Email",
    description:
      "The size limits Gmail, Outlook and other providers actually enforce, and how to get under them without losing readability.",
    date: "2026-08-12",
    readingTime: "3 min read",
    category: "Guides",
    icon: "mail",
    primaryTool: { slug: "compress-pdf", label: "Compress Your PDF" },
    faqs: [
      {
        q: "What's the actual attachment size limit for Gmail and Outlook?",
        a: "Gmail caps attachments at 25MB total per message, Outlook.com and most corporate Exchange setups cap at 20-25MB depending on the organization's mail server settings. Anything larger bounces or gets auto-converted to a shared-drive link.",
      },
      {
        q: "My PDF is 30MB, will Medium compression get it under 25MB?",
        a: "Usually, if the size is coming from photographs rather than scanned pages at very high DPI. If it doesn't get there in one pass, the file likely needs a size-reduction pass rather than a quality one, worth trying Low compression next.",
      },
    ],
    body: [
      {
        paragraphs: [
          "The email bounces back, or worse, it sends and just never arrives, no error, no explanation. Most attachment size limits are silent until you hit them, and by then you've already lost time.",
          "Gmail and Outlook.com both cap attachments at 25MB. A lot of corporate Exchange servers set the bar lower, sometimes 10-20MB, without telling you until the message fails.",
        ],
      },
      {
        heading: "Get under the limit",
        paragraphs: [],
        bullets: [
          "Run the file through {{tool:compress-pdf|Compress PDF}} on Medium first, that's usually enough for a scanned contract or a report with a handful of photos.",
          "If it's still too large, drop to Low, the text stays fully readable even though photographs lose some detail.",
          "For anything still over the limit after that, the file is probably mostly high-resolution scans rather than compressible photos, splitting it into two emails is often faster than fighting for a smaller size.",
        ],
      },
      {
        heading: "A habit worth building",
        paragraphs: [
          "If you regularly send the same kind of document (invoices, signed forms, reports), compress before attaching becomes a habit worth having rather than a fire you put out each time a message bounces.",
        ],
      },
    ],
  },
  {
    slug: "compress-pdf-on-android",
    title: "How to Compress a PDF on Android",
    description:
      "Shrinking a PDF from your phone, no desktop and no app install required.",
    date: "2026-08-12",
    readingTime: "3 min read",
    category: "Guides",
    icon: "smartphone",
    primaryTool: { slug: "compress-pdf", label: "Compress Your PDF" },
    faqs: [
      {
        q: "Do I need to install an app to compress a PDF on Android?",
        a: "No. The browser-based tool works directly in Chrome or any other mobile browser, so there's nothing to install or grant storage permissions to.",
      },
      {
        q: "Can I compress a PDF I just scanned with my phone's camera scanner?",
        a: "Yes, and it's actually one of the most common cases that needs it, camera-scanned documents tend to be much larger than the equivalent digital PDF, since each page is essentially a photograph.",
      },
    ],
    body: [
      {
        paragraphs: [
          "A PDF that's too big to attach or upload from your phone is a specific kind of frustrating, because the obvious fixes (a desktop compression app) assume you're at a desktop.",
        ],
      },
      {
        heading: "From your phone, start to finish",
        paragraphs: [],
        bullets: [
          "Open {{tool:compress-pdf|Compress PDF}} in Chrome or your default browser.",
          "Tap to upload, then choose the PDF from your Downloads, Files app, or wherever it's saved.",
          "Pick a compression level and tap Compress.",
          "Download the result directly to your device, ready to attach or share.",
        ],
      },
      {
        heading: "Why phone-scanned PDFs are often huge",
        paragraphs: [
          "Camera scanning apps typically save each page as a high-resolution image rather than optimized text-plus-image data, which is why a five-page scanned form can end up several times larger than a five-page digital document. Compression targets exactly that.",
        ],
      },
    ],
  },
  {
    slug: "pdf-too-large-how-to-reduce-it",
    title: "PDF Too Large? Here's How to Reduce It",
    description:
      "A troubleshooting guide for when a PDF won't upload, won't attach, or is just bigger than it has any right to be.",
    date: "2026-08-12",
    readingTime: "4 min read",
    category: "Guides",
    icon: "error_outline",
    primaryTool: { slug: "compress-pdf", label: "Compress Your PDF" },
    faqs: [
      {
        q: "Why is my PDF so much bigger than the document it was made from?",
        a: "Usually because it was created by scanning or printing to PDF rather than exporting digitally, both processes tend to embed full-resolution page images instead of clean text and vector graphics.",
      },
      {
        q: "I compressed it and it's still too large, what now?",
        a: "Check whether the file actually contains many pages of scanned images rather than a handful, compression has a ceiling, and a 200-page scanned document will stay large even at the lowest setting. Splitting it into smaller files is usually the practical answer at that point.",
      },
    ],
    body: [
      {
        paragraphs: [
          "There's usually a specific wall you've hit: an upload portal rejecting the file, an email bouncing, a storage quota warning. The fix depends a little on why the file got large in the first place.",
        ],
      },
      {
        heading: "First, figure out why it's large",
        paragraphs: [],
        bullets: [
          "Lots of photographs or scanned pages: this is the most common cause, and compression helps the most here.",
          "A handful of pages but still huge: check for embedded fonts, attachments, or forms with lots of fields, compression helps less in this case.",
          "Hundreds of pages: even well-compressed, a genuinely long document stays large, splitting it is often more useful than compressing it further.",
        ],
      },
      {
        heading: "The quickest fix",
        paragraphs: [
          "Run it through {{tool:compress-pdf|Compress PDF}} first, it solves the majority of size problems in one step. If the file is also unusually long, pairing it with {{tool:split-pdf|Split PDF}} handles the cases compression alone can't.",
        ],
      },
    ],
  },
  {
    slug: "merge-pdfs-on-mobile",
    title: "How to Merge PDFs on Mobile",
    description:
      "Combining PDFs from an iPhone or Android phone, without a laptop or a file-management app.",
    date: "2026-08-12",
    readingTime: "3 min read",
    category: "Guides",
    icon: "call_merge",
    primaryTool: { slug: "merge-pdf", label: "Merge PDFs Online" },
    faqs: [
      {
        q: "Can I reorder pages after merging on mobile?",
        a: "Reordering happens before merging, drag the file cards into the order you want, then merge. To rearrange pages inside an already-merged file, use Organize PDF afterward.",
      },
      {
        q: "Does this work the same on iPhone and Android?",
        a: "Yes, it's browser-based rather than app-based, so the steps are identical on Safari, Chrome, or any other mobile browser.",
      },
    ],
    body: [
      {
        paragraphs: [
          "Combining a few PDFs on a phone usually means juggling between a Files app, a Mail app, and whatever half-working PDF app you installed for this exact situation once and forgot about.",
        ],
      },
      {
        heading: "Merging from your phone",
        paragraphs: [],
        bullets: [
          "Open {{tool:merge-pdf|Merge PDF}} in your phone's browser.",
          "Upload each file, from your device storage, Downloads, or wherever your PDFs are saved.",
          "Drag to set the order, the same drag-and-reorder works with touch as it does with a mouse.",
          "Tap Merge PDF, then download or share the result directly.",
        ],
      },
      {
        heading: "If a file came from your camera",
        paragraphs: [
          "Photos of documents saved as PDFs through your phone's scanner tend to be large, running each one through {{tool:compress-pdf|Compress PDF}} before merging keeps the combined file a manageable size.",
        ],
      },
    ],
  },
  {
    slug: "how-to-extract-pages-from-pdf",
    title: "How to Extract Pages From a PDF",
    description:
      "Pull out just the pages you need into a new file, leaving the original document untouched.",
    date: "2026-08-12",
    readingTime: "3 min read",
    category: "Guides",
    icon: "content_cut",
    primaryTool: { slug: "extract-pages", label: "Extract Pages" },
    faqs: [
      {
        q: "Does extracting pages change the original PDF?",
        a: "No, extraction creates a new file containing just the pages you selected. The original document is left exactly as it was.",
      },
      {
        q: "Can I extract pages that aren't next to each other?",
        a: "Yes, you can select multiple separate ranges, like pages 2-4 and page 9, and they'll all come out in a single new PDF, in the order you picked them.",
      },
    ],
    body: [
      {
        paragraphs: [
          "Sometimes you don't need a whole document, just one section: the signature page from a contract, a single chapter, the appendix someone actually asked for.",
        ],
      },
      {
        heading: "How it works",
        paragraphs: [],
        bullets: [
          "Open {{tool:extract-pages|Extract Pages}} and upload the PDF.",
          "Select the page or page range you want, or add multiple ranges if you need more than one section.",
          "Extract to create a new file, the original stays untouched.",
        ],
      },
      {
        heading: "Extract vs. the alternatives",
        paragraphs: [
          "If instead you want to delete a few pages and keep the rest as one file, that's {{tool:remove-pages|Remove Pages}}, not extraction. If you want the whole document broken into several separate files, that's {{tool:split-pdf|Split PDF}}. Extraction is specifically for pulling one section out while leaving everything else as it was.",
        ],
      },
    ],
  },
  {
    slug: "how-to-remove-pages-from-pdf",
    title: "How to Remove Pages From a PDF",
    description:
      "Delete the pages you don't need and keep everything else as one clean document.",
    date: "2026-08-12",
    readingTime: "3 min read",
    category: "Guides",
    icon: "delete_sweep",
    primaryTool: { slug: "remove-pages", label: "Remove Pages" },
    faqs: [
      {
        q: "Can I remove multiple pages at once?",
        a: "Yes, select as many individual pages or ranges as you need, they're all removed in a single pass rather than one at a time.",
      },
      {
        q: "Will removing a page affect page numbers printed elsewhere in the document?",
        a: "Only automatic page-number fields update. Page numbers that were typed directly into the content as static text stay as they were, which can leave a gap in the sequence, worth checking after removal.",
      },
    ],
    body: [
      {
        paragraphs: [
          "A blank cover sheet, a duplicated page from a scan, an outdated terms page, most PDFs pick up a few pages over time that just don't need to be there anymore.",
        ],
      },
      {
        heading: "Removing pages",
        paragraphs: [],
        bullets: [
          "Open {{tool:remove-pages|Remove Pages}} and upload the file.",
          "Select the pages you want gone, individual pages or a range both work.",
          "Save, and download the document with the rest intact.",
        ],
      },
      {
        heading: "Order of operations",
        paragraphs: [
          "If you're also planning to merge this file with others, remove unwanted pages first, it keeps the page count of the final combined document predictable rather than requiring cleanup afterward.",
        ],
      },
    ],
  },
];

export function getPost(slug: string) {
  return BLOG_POSTS.find((p) => p.slug === slug) ?? null;
}

export function formatPostDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
