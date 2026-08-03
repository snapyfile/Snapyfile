export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  date: string;
  readingTime: string;
  category: string;
  icon: string;
  /** Paragraphs and headings that make up the article body. */
  body: { heading?: string; paragraphs: string[]; bullets?: string[] }[];
};

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "how-to-merge-pdf-files-online",
    title: "How to merge PDF files online in seconds",
    description:
      "A short, practical guide to combining several PDFs into one clean document, without installing software or creating an account.",
    date: "2026-01-12",
    readingTime: "4 min read",
    category: "Guides",
    icon: "call_merge",
    body: [
      {
        paragraphs: [
          "Merging PDFs is one of those small tasks that shows up constantly: a scanned contract in three parts, an invoice and its receipt, a set of chapter exports that should really be one thesis. Doing it by hand in a desktop editor is slow, and most online tools bury the button under ads and sign-up walls.",
          "SnapyFile's Merge PDF tool takes the opposite approach, drop your files in, drag them into the order you want, and download a single combined PDF.",
        ],
      },
      {
        heading: "Step by step",
        paragraphs: [],
        bullets: [
          "Open the Merge PDF tool and drop in every PDF you want to combine.",
          "Drag the file cards to set the page order, the preview list reflects the final document.",
          "Remove anything you added by mistake with the small remove control on each card.",
          "Press Merge PDF and download the result.",
        ],
      },
      {
        heading: "Tips for a clean result",
        paragraphs: [
          "If a scanned file looks heavier than the rest, run it through Compress PDF first, merging happens after compression, so the final document stays small.",
          "If one source file has pages you don't need, use Remove Pages before merging rather than editing the merged output afterwards. It keeps the page numbering predictable.",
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
    readingTime: "5 min read",
    category: "Guides",
    icon: "compress",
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
    ],
  },
  {
    slug: "protecting-pdfs-with-passwords",
    title: "Password-protecting a PDF: what it does and what it doesn't",
    description:
      "A plain-language look at PDF passwords, what they actually protect, when to use them, and how to avoid locking yourself out.",
    date: "2026-02-02",
    readingTime: "4 min read",
    category: "Security",
    icon: "lock",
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
    readingTime: "4 min read",
    category: "Guides",
    icon: "description",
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
    ],
  },
  {
    slug: "split-extract-or-remove-pages",
    title: "Split, extract or remove pages: which one do you need?",
    description:
      "Three tools that look similar and solve very different problems. Here's how to pick the right one first time.",
    date: "2026-04-18",
    readingTime: "3 min read",
    category: "Guides",
    icon: "content_cut",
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
          "Split PDF, breaks one document into several separate files, useful for chapter or invoice batches.",
          "Extract Pages, pulls a chosen range into a new PDF and leaves the original untouched.",
          "Remove Pages, keeps one document but deletes the pages you no longer want.",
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
    readingTime: "5 min read",
    category: "Security",
    icon: "shield",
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
          "Redact before you share rather than after, once a document leaves your machine you cannot pull it back. For anything genuinely sensitive, add a password to the PDF and send the passphrase over a separate channel.",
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
