"""
document_model.py - Step 6 of the in-house PDF layout engine.

Builds one ordered tree for a page: a list of Blocks (paragraphs, tables,
or side-by-side column groups), completely independent of docx/HTML/
anything else. This is the payoff step -- once a PDF maps cleanly into
this model, serializing it to .docx (step 7) is mechanical, and the same
model could later feed a markdown or HTML serializer with no new
extraction work.

--- What's new here, beyond regions + tables --------------------------------
region_segmentation.py and table_detection.py deliberately left one thing
unsolved: a region that ISN'T a table but genuinely has two side-by-side
columns of independent text (e.g. "Bill To" / "Invoice Details" -- the
customer's multi-line address on the left, the invoice number and date on
the right, on their own independent line rhythms). Treating that as one
merged block reads its lines in the wrong order (interleaving both
columns); treating it as a table mis-groups rows (verified in step 5 --
a customer's address line got merged with the invoice date because their
y-ranges happened to overlap even though they're unrelated).

The fix: split such a region into its columns FIRST, using a vertical
gutter -- an x-range with no content anywhere in the region -- then run
independent line-grouping on each column's words. Because each column is
now genuinely single-column text, simple true-overlap line clustering
(the same technique table_detection.py uses for rows) works correctly on
it with no cross-column interference.

--- Calibration ---------------------------------------------------------
On the Bill To / Invoice Details region, the real gutter is ~136pt wide
(no word starts or ends inside it anywhere in the region). MIN_GUTTER_PT
of 30 is a conservative floor -- comfortably below a real column gutter,
comfortably above normal within-line word spacing (~2-10pt) -- tune
against your own corpus if a tighter multi-column layout needs it.
"""

from dataclasses import dataclass, field
from pdf_style import words_to_spans

MIN_GUTTER_PT = 30.0
LINE_OVERLAP_SLACK_PT = 0.5


@dataclass
class Line:
    spans: list = field(default_factory=list)  # list of Span, left to right
    top: float = 0.0
    bottom: float = 0.0
    fill_color: tuple = None  # (r, g, b) 0-255, or None -- see _group_into_lines

    @property
    def text(self) -> str:
        return "".join(s.text for s in self.spans)


@dataclass
class ParagraphBlock:
    lines: list = field(default_factory=list)  # list of Line

    @property
    def text(self) -> str:
        return "\n".join(l.text for l in self.lines)


@dataclass
class ColumnsBlock:
    columns: list = field(default_factory=list)       # list of list-of-Block, left to right
    column_bounds: list = field(default_factory=list)  # list of (x0, x1), same order as columns


@dataclass
class TableBlock:
    table: object  # table_detection.Table


@dataclass
class Document:
    blocks: list = field(default_factory=list)  # ordered top-to-bottom


def _group_into_lines(words: list, rects: list = None) -> list:
    """True-overlap line clustering (same technique as table_detection's
    row clustering) -- returns Line objects in top-to-bottom order, each
    holding its words as Spans (see pdf_style.py) so per-word formatting
    survives into the docx serializer. Pass rects to also detect a
    highlighted line's background fill (e.g. the invoice's "Total" row in
    its totals panel, which is a ColumnsBlock, not a TableBlock -- reuses
    table_detection's row-fill logic since it's the identical problem at
    the granularity of one line instead of one table row)."""
    from table_detection import _cluster_rows, _detect_row_fill

    rows = _cluster_rows(words, tolerance=LINE_OVERLAP_SLACK_PT)
    lines = []
    for top, bottom, row_words in rows:
        ws = sorted(row_words, key=lambda w: w["x0"])
        spans = words_to_spans(ws)
        fill_color = None
        if rects:
            line_x0 = min(w["x0"] for w in ws)
            line_x1 = max(w["x1"] for w in ws)
            fill_color = _detect_row_fill(top, bottom, rects, x0=line_x0, x1=line_x1)
        lines.append(Line(spans=spans, top=top, bottom=bottom, fill_color=fill_color))
    return lines


def _find_gutters(words: list, min_gutter: float = MIN_GUTTER_PT) -> list:
    """Find every x-range with no content anywhere in the region that's
    wide enough to be a real column gutter (not just word-spacing).
    Returns a list of (gutter_start, gutter_end), left to right -- a
    region can have more than one (e.g. a 3-column label/value layout),
    which a "widest gap only" approach would silently merge two of the
    columns together on. Verified against a real case: the invoice's
    totals panel has a left text block, a middle label column, and a
    right value column -- two separate ~140pt gutters, not one."""
    if not words:
        return []
    intervals = sorted((w["x0"], w["x1"]) for w in words)
    merged = []
    for x0, x1 in intervals:
        if merged and x0 <= merged[-1][1]:
            merged[-1] = (merged[-1][0], max(merged[-1][1], x1))
        else:
            merged.append((x0, x1))
    gutters = []
    for i in range(1, len(merged)):
        gap = merged[i][0] - merged[i - 1][1]
        if gap >= min_gutter:
            gutters.append((merged[i - 1][1], merged[i][0]))
    return gutters


def _split_into_columns(words: list):
    """Split a region's words into left-to-right column groups using
    every real x-gutter found (not just the widest). Returns
    (column_word_groups, column_bounds) -- ([words], [(min_x0,max_x1)])
    unchanged if no real gutter exists."""
    gutters = _find_gutters(words)
    if not gutters:
        x0 = min((w["x0"] for w in words), default=0)
        x1 = max((w["x1"] for w in words), default=0)
        return [words], [(x0, x1)]

    # cut the x-axis at each gutter's midpoint; assign each word to the
    # column band its x0 falls in
    cut_points = [-1e9] + [(g[0] + g[1]) / 2 for g in gutters] + [1e9]
    columns = [[] for _ in range(len(cut_points) - 1)]
    for w in words:
        for i in range(len(cut_points) - 1):
            if cut_points[i] <= w["x0"] < cut_points[i + 1]:
                columns[i].append(w)
                break

    result_cols, result_bounds = [], []
    for col_words in columns:
        if not col_words:
            continue
        result_cols.append(col_words)
        result_bounds.append((min(w["x0"] for w in col_words), max(w["x1"] for w in col_words)))

    if len(result_cols) < 2:
        x0 = min((w["x0"] for w in words), default=0)
        x1 = max((w["x1"] for w in words), default=0)
        return [words], [(x0, x1)]
    return result_cols, result_bounds


def build_document(pdf_path: str, page_number: int = 1) -> "Document":
    import pdfplumber
    from region_segmentation import segment_page
    from table_detection import looks_like_table, detect_table

    doc = Document()
    with pdfplumber.open(pdf_path) as pdf:
        page = pdf.pages[page_number - 1]
        regions = segment_page(page)

        for region in regions:
            if looks_like_table(region.words):
                table = detect_table(region.words, rects=region.rects)
                doc.blocks.append(TableBlock(table=table))
                continue

            column_word_groups, column_bounds = _split_into_columns(region.words)
            if len(column_word_groups) >= 2:
                columns = []
                for col_words in column_word_groups:
                    lines = _group_into_lines(col_words, rects=region.rects)
                    columns.append([ParagraphBlock(lines=lines)])
                doc.blocks.append(ColumnsBlock(columns=columns, column_bounds=column_bounds))
            else:
                lines = _group_into_lines(region.words, rects=region.rects)
                doc.blocks.append(ParagraphBlock(lines=lines))

    return doc


def print_document(doc: "Document") -> None:
    for i, block in enumerate(doc.blocks):
        if isinstance(block, ParagraphBlock):
            print(f"[{i}] PARAGRAPH:")
            for line in block.lines:
                print(f"      {line.text!r}")
        elif isinstance(block, TableBlock):
            print(f"[{i}] TABLE ({len(block.table.rows)} rows x {len(block.table.column_anchors)} cols):")
            for row in block.table.rows:
                print(f"      {[c.text for c in row.cells]}")
        elif isinstance(block, ColumnsBlock):
            print(f"[{i}] COLUMNS ({len(block.columns)}):")
            for ci, col in enumerate(block.columns):
                print(f"      -- column {ci} --")
                for sub_block in col:
                    for line in sub_block.lines:
                        print(f"        {line.text!r}")


if __name__ == "__main__":
    import sys

    pdf_path = sys.argv[1] if len(sys.argv) > 1 else "Sale.pdf"
    doc = build_document(pdf_path)
    print(f"Document: {len(doc.blocks)} top-level blocks\n")
    print_document(doc)