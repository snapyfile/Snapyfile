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
};

/** Turns an admin's plain-text content into body blocks. A line starting
 * with "# " becomes a large heading for the block that follows it; "## "
 * becomes a small heading. Blank lines separate paragraphs within a
 * block. A line starting with "- " or "* " is a bullet list item. */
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
    if (current.heading || current.paragraphs.length > 0 || current.bullets?.length) {
      blocks.push(current);
    }
  }

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (line.startsWith("## ")) {
      flushBlock();
      current = { heading: line.slice(3).trim(), headingSize: "sm", paragraphs: [] };
      continue;
    }
    if (line.startsWith("# ")) {
      flushBlock();
      current = { heading: line.slice(2).trim(), headingSize: "lg", paragraphs: [] };
      continue;
    }
    if (line.startsWith("- ") || line.startsWith("* ")) {
      flushParagraph();
      current.bullets = [...(current.bullets ?? []), line.slice(2).trim()];
      continue;
    }
    if (!line) {
      flushParagraph();
      continue;
    }
    paragraphBuf.push(line);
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
