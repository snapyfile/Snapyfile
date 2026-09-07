export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  date: string;
  updatedDate?: string;
  readingTime: string;
  category: string;
  icon: string;
  /** Cover image shown on the blog index card and at the top of the article. */
  imageUrl?: string;
  /** The primary SnapyFile tool this article should drive users to. */
  primaryTool?: { slug: string; label: string };
  /** Other tools worth linking to from this article, shown as a list. */
  relatedTools?: { slug: string; label: string }[];
  faqs?: { q: string; a: string }[];
  /** Paragraphs and headings that make up the article body. Inline tool
   * links use {{tool:slug|label}} syntax; inline **bold**, *italic*, and
   * __underline__ are also supported. `headingSize` picks between a large
   * (h2, "lg") and small (h3, "sm") heading; defaults to "lg". Rendered
   * by the article page. */
  body: { heading?: string; headingSize?: "lg" | "sm"; paragraphs: string[]; bullets?: string[] }[];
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
    primaryTool: { slug: "split-pdf", label: "Split PDF" },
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
    primaryTool: { slug: "protect-pdf", label: "Protect PDF" },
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
  {
    slug: "how-to-convert-pdf-to-word",
    title: "How to Convert PDF to Word",
    description:
      "Turn a PDF back into an editable .docx, and what to expect from the conversion depending on how the PDF was made.",
    date: "2026-08-18",
    readingTime: "4 min read",
    category: "Guides",
    icon: "description",
    primaryTool: { slug: "pdf-to-word", label: "Convert PDF to Word" },
    faqs: [
      {
        q: "Will the formatting look exactly the same in Word as it did in the PDF?",
        a: "Very close for most documents, since fonts, layout, and basic tables are reconstructed automatically. Complex multi-column layouts or PDFs with no underlying text structure (scanned pages) are the two cases where you'll see the most drift and may need to tidy up the result manually.",
      },
      {
        q: "Can I convert a scanned PDF to Word?",
        a: "Yes, though the result depends on whether the PDF has a text layer already. A scanned page saved as a plain image needs OCR to extract editable text at all, rather than a straightforward layout conversion.",
      },
      {
        q: "Why did my PDF's table come out oddly spaced in Word?",
        a: "PDFs don't store an explicit table structure the way Word does, converters have to infer column boundaries from where text sits on the page. Tables with visible grid lines convert most reliably; borderless tables laid out purely with spacing are the trickiest case.",
      },
    ],
    body: [
      {
        paragraphs: [
          "A PDF is meant to look the same everywhere, which is exactly the problem when you need to actually edit it. Converting back to Word gives you editable text, but how well it comes out depends heavily on how the PDF was built in the first place.",
        ],
      },
      {
        heading: "What converts cleanly",
        paragraphs: [],
        bullets: [
          "Documents exported directly from Word, Google Docs, or similar, these have clean, well-structured text underneath and convert the most reliably.",
          "Simple tables with visible borders, the grid lines give the converter clear column and row boundaries to work from.",
          "Standard fonts (Calibri, Arial, Times New Roman), these map back correctly without substitution.",
        ],
      },
      {
        heading: "What needs a closer look afterward",
        paragraphs: [],
        bullets: [
          "Scanned documents with no text layer, these need OCR first, plain conversion will produce an empty or garbled document.",
          "Borderless tables laid out with spacing rather than grid lines, worth a quick check that columns landed where expected.",
          "Multi-column layouts (newsletters, some invoices), these can convert into an unexpected reading order since Word documents flow in a single column by default.",
        ],
      },
      {
        heading: "Going the other direction",
        paragraphs: [
          "If you're starting from a Word document and need a PDF instead, that's the simpler direction, see converting Word to PDF the right way.",
        ],
      },
    ],
  },
  {
    slug: "how-to-convert-pdf-to-excel",
    title: "How to Convert PDF to Excel",
    description:
      "Getting tables out of a PDF and into a real, editable spreadsheet, without retyping every row by hand.",
    date: "2026-08-18",
    readingTime: "4 min read",
    category: "Guides",
    icon: "table_chart",
    primaryTool: { slug: "pdf-to-excel", label: "Convert PDF to Excel" },
    faqs: [
      {
        q: "Will formulas from the original spreadsheet come back after conversion?",
        a: "No. A PDF only contains the calculated values that were visible when it was created, not the underlying formulas, since PDFs don't preserve spreadsheet logic. You'll get the numbers as static values in Excel, not live calculations.",
      },
      {
        q: "What happens if my PDF has multiple tables on one page?",
        a: "Each table is generally detected and extracted separately where there's clear visual separation between them. Tables that sit very close together with little gap between them are more likely to get merged incorrectly, worth a quick check after conversion.",
      },
      {
        q: "Does this work on a PDF that's just one table spanning many pages?",
        a: "Yes, a multi-page table converts with each page's rows appended in order, though it's worth checking the header row didn't get repeated as data partway through if the source PDF repeated headers on every page.",
      },
    ],
    body: [
      {
        paragraphs: [
          "A financial statement, an exported report, a data table someone sent as a PDF instead of the original file, retyping rows of numbers by hand is exactly the kind of tedious that a converter should be handling instead.",
        ],
      },
      {
        heading: "What to expect",
        paragraphs: [
          "The tool detects table structure from the PDF and reconstructs it as rows and columns in a real .xlsx file you can sort, filter, and calculate with. Text outside of tables comes through too, but the main value here is getting tabular data into a format you can actually work with.",
        ],
      },
      {
        heading: "Getting the cleanest result",
        paragraphs: [],
        bullets: [
          "PDFs with visible table borders convert most reliably, the grid gives clear row and column boundaries.",
          "If a PDF has several small tables close together, check the output carefully, tight spacing is the main thing that can cause two tables to merge into one incorrectly.",
          "Remember that formulas don't survive the round trip, only the values, if you need working formulas you'll need to rebuild them in Excel afterward.",
        ],
      },
      {
        heading: "Sending data the other way",
        paragraphs: [
          "If you're starting with a spreadsheet and need a shareable, non-editable version instead, {{tool:excel-to-pdf|Excel to PDF}} is the direction you want.",
        ],
      },
    ],
  },
  {
    slug: "how-to-convert-excel-to-pdf",
    title: "How to Convert Excel to PDF",
    description:
      "Turning a spreadsheet into a clean, shareable PDF without columns cutting off or pages splitting in the wrong place.",
    date: "2026-08-18",
    readingTime: "3 min read",
    category: "Guides",
    icon: "table_chart",
    primaryTool: { slug: "excel-to-pdf", label: "Convert Excel to PDF" },
    faqs: [
      {
        q: "Why does my Excel sheet look cut off in the PDF?",
        a: "PDFs use fixed page widths, so a spreadsheet wider than the printable area gets cut off unless the print area or scaling is set correctly in Excel first. Set the print area and check page layout in Excel's Page Setup before converting for a predictable result.",
      },
      {
        q: "Can I convert just one sheet from a workbook with several?",
        a: "Yes, select the sheet you want, or set Excel's print area to just the range you need, before exporting. The conversion follows whatever print area and sheet selection is already configured.",
      },
      {
        q: "Will my Excel formulas show up as formulas in the PDF?",
        a: "No, a PDF is a fixed snapshot, so formulas convert to their calculated values, not the formula itself. This is expected, a PDF is meant to be shared and read, not recalculated.",
      },
    ],
    body: [
      {
        paragraphs: [
          "Sending someone a raw .xlsx file when you just want them to read it invites accidental edits, sorting mishaps, and formula changes. A PDF freezes the sheet exactly as intended.",
        ],
      },
      {
        heading: "Before you convert",
        paragraphs: [],
        bullets: [
          "Set the print area in Excel to exactly the range you want in the PDF, everything outside it gets left out.",
          "Check Page Layout > Print Titles if your sheet is wide, this repeats header columns on each page instead of losing context.",
          "Use Page Setup's 'Fit to' scaling if a wide table keeps spilling onto extra pages.",
        ],
      },
      {
        heading: "Converting",
        paragraphs: [
          "Once the print area and scaling look right in Excel's print preview, run the file through {{tool:excel-to-pdf|Excel to PDF}}. What you see in that preview is what the PDF will contain, so it's worth getting right before converting rather than after.",
        ],
      },
    ],
  },
  {
    slug: "how-to-convert-pdf-to-powerpoint",
    title: "How to Convert PDF to PowerPoint",
    description:
      "Turning PDF slides or a PDF report into an editable presentation you can actually work with in PowerPoint.",
    date: "2026-08-18",
    readingTime: "3 min read",
    category: "Guides",
    icon: "slideshow",
    primaryTool: { slug: "pdf-to-ppt", label: "Convert PDF to PowerPoint" },
    faqs: [
      {
        q: "I received a PDF export of a deck someone else made, will editing it in PowerPoint be easy?",
        a: "Text and images convert to editable elements, but expect to spend some time tidying spacing and alignment, a PDF doesn't preserve the original slide layout's structure, only its visual appearance, so the converter is rebuilding an approximation rather than restoring the original file.",
      },
      {
        q: "Does each PDF page become its own slide?",
        a: "Yes, one page maps to one slide, in order.",
      },
    ],
    body: [
      {
        paragraphs: [
          "The original .pptx is gone, all you have is a PDF export, and now you need to actually change a slide. This is a common enough situation, and it's exactly what this conversion is for.",
        ],
      },
      {
        heading: "What to expect",
        paragraphs: [
          "Each page of the PDF becomes one slide, with text and images placed as separate, editable elements rather than a flattened image. It's a reconstruction, not a restoration, expect to nudge some spacing and alignment once it's open in PowerPoint, particularly on visually dense slides.",
        ],
      },
      {
        heading: "If you're starting from PowerPoint instead",
        paragraphs: [
          "Going the other direction, turning a finished deck into a PDF for sharing, is the more reliable conversion since there's no layout to reconstruct, see {{tool:ppt-to-pdf|PowerPoint to PDF}}.",
        ],
      },
    ],
  },
  {
    slug: "how-to-convert-a-scanned-document-to-pdf",
    title: "How to Convert a Scanned Document to PDF",
    description:
      "Turning phone photos or scanner output into a single, properly ordered PDF, and when you need OCR instead of just a scan.",
    date: "2026-08-18",
    readingTime: "4 min read",
    category: "Guides",
    icon: "document_scanner",
    primaryTool: { slug: "scan-pdf", label: "Scan to PDF" },
    faqs: [
      {
        q: "What's the difference between just scanning to PDF and using OCR?",
        a: "A plain scan saves each page as an image inside a PDF, you can view and print it, but you can't select or search the text. OCR (optical character recognition) additionally reads the text in that image and adds a real, searchable, selectable text layer underneath it.",
      },
      {
        q: "My scanned pages came out in the wrong order, what happened?",
        a: "This usually happens when photos or scans are uploaded in the order they were taken rather than the order they should read in. Check the page order before finalizing, most scan tools let you drag pages to reorder them.",
      },
      {
        q: "Can I combine photos from my phone into one scanned PDF?",
        a: "Yes, that's one of the most common uses, photograph each page, upload them together, and they combine into a single multi-page PDF in the order you arrange them.",
      },
    ],
    body: [
      {
        paragraphs: [
          "A stack of paper becomes a stack of phone photos becomes, ideally, one clean PDF you can actually search, share, and file away, not a folder of oddly-cropped images with the pages out of order.",
        ],
      },
      {
        heading: "Scanning from your phone",
        paragraphs: [],
        bullets: [
          "Photograph each page in good, even lighting, avoiding shadows across the text.",
          "Upload the photos to {{tool:scan-pdf|Scan to PDF}} in the order they should appear, or drag to reorder afterward.",
          "Combine them into a single PDF rather than sending separate image files.",
        ],
      },
      {
        heading: "Plain scan vs. searchable scan",
        paragraphs: [
          "A basic scan-to-PDF gives you an image of each page, fine for archiving or printing, but you can't select or search the text inside it. If you need to search the document later, or copy a paragraph out of it, OCR adds a real text layer underneath the image so the content becomes searchable and selectable without changing how the page looks.",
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
