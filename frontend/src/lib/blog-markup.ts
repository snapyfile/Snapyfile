/**
 * Shared lightweight markup for blog post content: turns an admin's
 * plain-text textarea input into structured body blocks
 * (parseContentToBody), and tokenizes a line's inline markup for
 * rendering ({{tool:slug|label}}, **bold**, *italic*, __underline__)
 * (tokenizeInline). Deliberately not full Markdown -- just the four
 * things the admin blog form's toolbar can insert, kept in one place so
 * the admin form, the stored content, and the public article renderer
 * all agree on the same syntax.
 */

export type BodyBlock = {
  heading?: string;
  headingSize?: "lg" | "sm";
  paragraphs: string[];
  bullets?: string[];
  /** A GitHub-flavored-markdown-style pipe table, its own dedicated block
   * (never mixed with paragraphs/bullets in the same block, same as how
   * a heading always starts a fresh block). */
  table?: { headers: string[]; rows: string[][] };
};

/** Splits a "| a | b |" line into its trimmed cell strings, tolerating a
 * missing leading/trailing pipe. */
function splitTableRow(line: string): string[] {
  let s = line.trim();
  if (s.startsWith("|")) s = s.slice(1);
  if (s.endsWith("|")) s = s.slice(0, -1);
  return s.split("|").map((c) => c.trim());
}

/** A markdown table separator row, e.g. "| --- | :--- | ---: |". */
function isTableSeparatorLine(line: string): boolean {
  const trimmedLine = line.trim();
  if (!trimmedLine.startsWith("|") && !trimmedLine.includes("-")) return false;
  const cells = splitTableRow(trimmedLine);
  return cells.length > 0 && cells.every((c) => /^:?-{2,}:?$/.test(c));
}

/** Turns an admin's plain-text content into body blocks. A line starting
 * with "# " becomes a large heading for the block that follows it; "## "
 * becomes a small heading. Blank lines separate paragraphs within a
 * block. A line starting with "- " or "* " is a bullet list item. A
 * "| a | b |" header line immediately followed by a "| --- | --- |"
 * separator line starts a table, which consumes every following "|"-led
 * line as a data row until a blank/non-pipe line ends it. */
export function parseContentToBody(content: string): BodyBlock[] {
  const trimmed = content.trim();
  if (!trimmed) return [{ paragraphs: [] }];

  const lines = trimmed.split("\n");
  const blocks: BodyBlock[] = [];
  let current: BodyBlock = { paragraphs: [] };
  let paragraphBuf: string[] = [];

  function flushParagraph() {
    const text = paragraphBuf.join(" ").trim();
    if (text) current.paragraphs.push(text);
    paragraphBuf = [];
  }
  function flushBlock() {
    flushParagraph();
    if (
      current.heading ||
      current.paragraphs.length > 0 ||
      current.bullets?.length ||
      current.table
    ) {
      blocks.push(current);
    }
  }

  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trim();

    if (line.startsWith("## ")) {
      flushBlock();
      current = { heading: line.slice(3).trim(), headingSize: "sm", paragraphs: [] };
      i++;
      continue;
    }
    if (line.startsWith("# ")) {
      flushBlock();
      current = { heading: line.slice(2).trim(), headingSize: "lg", paragraphs: [] };
      i++;
      continue;
    }
    if (line.startsWith("- ") || line.startsWith("* ")) {
      flushParagraph();
      current.bullets = [...(current.bullets ?? []), line.slice(2).trim()];
      i++;
      continue;
    }
    if (line.startsWith("|") && i + 1 < lines.length && isTableSeparatorLine(lines[i + 1])) {
      // A table always gets its own block, same as a heading always
      // starting a fresh one -- simpler than mixing table rows with
      // surrounding paragraph/bullet state in the same block.
      flushBlock();
      const headers = splitTableRow(line);
      const rows: string[][] = [];
      i += 2; // skip the header row and the separator row
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        rows.push(splitTableRow(lines[i]));
        i++;
      }
      blocks.push({ paragraphs: [], table: { headers, rows } });
      current = { paragraphs: [] };
      continue;
    }
    if (!line) {
      flushParagraph();
      i++;
      continue;
    }
    paragraphBuf.push(line);
    i++;
  }
  flushBlock();

  return blocks.length > 0 ? blocks : [{ paragraphs: [trimmed] }];
}

/** The reverse of parseContentToBody -- rebuilds the plain-text/markup
 * form from body blocks, so the admin form can show existing content
 * (e.g. a static post) back in the editable textarea. */
export function bodyToContent(body: BodyBlock[]): string {
  return body
    .map((block) => {
      const parts: string[] = [];
      if (block.heading) {
        parts.push(`${block.headingSize === "sm" ? "##" : "#"} ${block.heading}`);
      }
      if (block.paragraphs.length > 0) parts.push(block.paragraphs.join("\n\n"));
      if (block.bullets && block.bullets.length > 0) {
        parts.push(block.bullets.map((b) => `- ${b}`).join("\n"));
      }
      if (block.table) {
        const { headers, rows } = block.table;
        const headerLine = `| ${headers.join(" | ")} |`;
        const sepLine = `| ${headers.map(() => "---").join(" | ")} |`;
        const rowLines = rows.map((r) => `| ${r.join(" | ")} |`);
        parts.push([headerLine, sepLine, ...rowLines].join("\n"));
      }
      return parts.join("\n\n");
    })
    .join("\n\n");
}

export type InlineToken =
  | { type: "text"; text: string }
  | { type: "bold"; text: string }
  | { type: "italic"; text: string }
  | { type: "underline"; text: string }
  | { type: "tool"; slug: string; label: string };

/** Splits a line of text into typed tokens for bold, italic, underline,
 * and {{tool:slug|label}} markers. Order in the alternation matters:
 * the tool marker and underline are tried before the double-asterisk
 * (bold) and single-asterisk (italic) patterns so a lone asterisk
 * inside those never gets misread, and bold is tried before italic so
 * two adjacent asterisk pairs aren't read as two separate italic
 * markers. */
export function tokenizeInline(text: string): InlineToken[] {
  const pattern = /(\{\{tool:[a-z0-9-]+\|[^}]+\}\})|(__[^_]+__)|(\*\*[^*]+\*\*)|(\*[^*]+\*)/g;
  const tokens: InlineToken[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: "text", text: text.slice(lastIndex, match.index) });
    }
    const part = match[0];
    const toolMatch = part.match(/^\{\{tool:([a-z0-9-]+)\|([^}]+)\}\}$/);
    if (toolMatch) {
      tokens.push({ type: "tool", slug: toolMatch[1], label: toolMatch[2] });
    } else if (part.startsWith("__")) {
      tokens.push({ type: "underline", text: part.slice(2, -2) });
    } else if (part.startsWith("**")) {
      tokens.push({ type: "bold", text: part.slice(2, -2) });
    } else {
      tokens.push({ type: "italic", text: part.slice(1, -1) });
    }
    lastIndex = pattern.lastIndex;
  }
  if (lastIndex < text.length) {
    tokens.push({ type: "text", text: text.slice(lastIndex) });
  }
  return tokens;
}
