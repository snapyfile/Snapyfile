"""
table_detection.py - Step 5 of the in-house PDF layout engine.

Takes the words (and vector rects/lines) belonging to ONE region -- as
produced by region_segmentation.py -- and, if that region looks like a
table, reconstructs its row/column grid. Deliberately does not look at
the rest of the page: table detection working region-by-region, instead
of on the whole flat page, is the entire fix for the "everything gets
fused into one mega-table" bug region segmentation exists to prevent.

--- Two different table styles ----------------------------------------------
"Ruled" tables have real vector lines forming a grid -- straightforward,
the lines themselves ARE the column/row boundaries. "Stream"/borderless
tables (most invoices, most real-world PDFs) have no grid lines at all;
column alignment is implied purely by consistent x-positions across
several rows. This module currently implements the stream/borderless
case, since that's what pdf2docx handles worst and what caused the bug
this whole project started from. Ruled-table detection is a smaller,
more deterministic follow-up: once vector lines are confirmed to form a
real grid, they can be fed in as pre-set column anchors instead of
inferring them from text (see detect_table's `column_anchors` parameter).

--- The two-step approach -----------------------------------------------
1. Cluster words into rows (by y-position), and within each row split
   into "cell runs" wherever the horizontal gap between words is bigger
   than normal word-spacing. This handles a real, easy-to-miss quirk:
   numbers/currency symbols in a PDF often land a few points off the rest
   of their row's baseline (we saw exactly this on the Amiiu invoice --
   one visual table row was fragmented across 6 different `top` values by
   pdfplumber). Row clustering uses a wider tolerance than cell-splitting
   specifically to absorb that.
2. Collect every cell's x0 across all rows and find the x-positions that
   recur across multiple rows -- those are the real column boundaries.
   A single row's word-gaps can't tell you where the columns are (a
   header cell like "Item Name" is two words with a small gap, no
   different in isolation from a genuine column break); only looking
   across many rows at once can.

--- Calibration (Amiiu Creations invoice item table) -------------------------
Same-cell word gaps (e.g. "Item" / "Name", "HSN/" / "SAC"): ~2-2.5pt.
Between-column gaps: 28pt and up. A CELL_SPLIT_GAP_PT of 6.0 sits safely
between the two.

Row clustering originally used a loose gap tolerance (absorbing pdfplumber
splitting one visual table row across several `top` values -- currency
symbols and digits often land a couple points off the rest of their row).
That tolerance turned out to be the same magnitude as ordinary paragraph
line-spacing elsewhere on the page, so it was silently merging unrelated
lines together outside the table (verified: it merged a customer's
address line into the invoice-date line in a neighbouring column).
Row clustering now uses true vertical-interval OVERLAP instead of a gap
tolerance: two word-fragments belong to the same row only if their y-spans
genuinely overlap (or all but touch, 0.5pt slack for rounding), not merely
"close". That correctly reassembles the item table's fragmented row
without any large tolerance, and does not falsely merge adjacent lines
that happen to sit close together but never actually overlap.
--- Visual formatting (added after structure was validated) -----------------
Cells carry a list of Spans (see pdf_style.py), not flat text -- verified
on the real invoice that a single number ("₹26,040.00") can mix two
embedded fonts (the currency symbol in Arial-Bold, the digits in Times-
Bold), so anything coarser than per-word styling would misrepresent one
of them. Row background fill (e.g. the item table's blue header row, the
purple "Total" highlight) is detected from the region's vector rects and
attached to TableRow, not to individual cells -- verified these fills are
drawn as one rect spanning the full row width in the source PDF, not as
separate per-cell fills, so representing it at the row level matches the
source exactly and is simpler than inventing a per-cell split that isn't
actually there.
"""

from dataclasses import dataclass, field
from pdf_style import Span, word_to_span, words_to_spans, normalize_color

CELL_SPLIT_GAP_PT = 6.0
ROW_OVERLAP_SLACK_PT = 0.5
COLUMN_CLUSTER_TOLERANCE_PT = 10.0
MIN_COLUMN_RECURRENCE = 2       # a column anchor must appear in at least this many rows
MIN_ROWS_FOR_TABLE = 2          # fewer rows than this -> not worth calling a table
FILL_ROW_COVERAGE = 0.6         # a rect must cover at least this fraction of a row's height to count as its fill


@dataclass
class Cell:
    spans: list = field(default_factory=list)  # list of Span, left to right
    x0: float = 0.0
    x1: float = 0.0

    @property
    def text(self) -> str:
        return "".join(s.text for s in self.spans)


@dataclass
class TableRow:
    top: float
    bottom: float
    cells: list = field(default_factory=list)  # list of Cell, one per column anchor
    fill_color: tuple = None  # (r, g, b) 0-255, or None for no background


@dataclass
class Table:
    rows: list = field(default_factory=list)   # list of TableRow
    column_anchors: list = field(default_factory=list)

    def as_text_grid(self) -> list:
        return [[c.text for c in row.cells] for row in self.rows]

    def column_bounds(self) -> list:
        """(x0, x1) per column, left to right. x0 is the column's anchor;
        x1 is either the next column's anchor or, for the last column,
        the widest actual cell content seen in it (anchors only mark
        where a column STARTS, so the last column's width has to come
        from its content instead)."""
        anchors = self.column_anchors
        if not anchors:
            return []
        bounds = []
        for i, x0 in enumerate(anchors):
            if i + 1 < len(anchors):
                bounds.append((x0, anchors[i + 1]))
            else:
                max_x1 = max((row.cells[i].x1 for row in self.rows if i < len(row.cells)), default=x0 + 40)
                bounds.append((x0, max(max_x1, x0 + 20)))
        return bounds


def _cluster_rows(words: list, tolerance: float = ROW_OVERLAP_SLACK_PT) -> list:
    """Group words into visual rows using true vertical-interval overlap
    (see module docstring for why this replaced a gap-tolerance approach).
    Returns list of (top, bottom, [words]) in top-to-bottom order."""
    from region_segmentation import _merge_into_bands

    intervals = [(w["top"], w["bottom"]) for w in words]
    bands = _merge_into_bands(intervals, tolerance=tolerance)
    rows = []
    for top, bottom in bands:
        row_words = [w for w in words if top - 0.5 <= w["top"] <= bottom + 0.5]
        rows.append((top, bottom, row_words))
    return rows


def _split_row_into_cells(row_words: list, min_gap: float = CELL_SPLIT_GAP_PT) -> list:
    """Sort a row's words left-to-right and split into cell runs wherever
    the gap between consecutive words exceeds min_gap. Returns list of
    (x0, x1, [words]) -- words kept raw (not merged to text) so callers
    can build per-word Spans and preserve mixed formatting within a cell."""
    ws = sorted(row_words, key=lambda w: w["x0"])
    cells = []
    current = None
    for w in ws:
        if current is None:
            current = {"x0": w["x0"], "x1": w["x1"], "words": [w]}
            continue
        gap = w["x0"] - current["x1"]
        if gap > min_gap:
            cells.append(current)
            current = {"x0": w["x0"], "x1": w["x1"], "words": [w]}
        else:
            current["x1"] = max(current["x1"], w["x1"])
            current["words"].append(w)
    if current is not None:
        cells.append(current)

    return [(c["x0"], c["x1"], sorted(c["words"], key=lambda w: w["x0"])) for c in cells]


def _detect_column_anchors(rows_of_cells: list, tolerance: float = COLUMN_CLUSTER_TOLERANCE_PT,
                            min_recurrence: int = MIN_COLUMN_RECURRENCE) -> list:
    """Cluster cell x0 positions across all rows; keep clusters that
    recur in at least min_recurrence different rows. Returns sorted list
    of anchor x-positions."""
    all_x0 = sorted(x0 for cells in rows_of_cells for x0, _, _ in cells)
    if not all_x0:
        return []

    raw_clusters = []
    for x0 in all_x0:
        if raw_clusters and x0 - raw_clusters[-1][-1] <= tolerance:
            raw_clusters[-1].append(x0)
        else:
            raw_clusters.append([x0])

    anchors = []
    for cluster in raw_clusters:
        # how many distinct rows contributed to this cluster (not just how
        # many cells -- a single row could contribute a wrapped cell twice)
        rows_hit = sum(
            1 for cells in rows_of_cells
            if any(min(cluster) - tolerance <= x0 <= max(cluster) + tolerance for x0, _, _ in cells)
        )
        if rows_hit >= min_recurrence:
            anchors.append(sum(cluster) / len(cluster))
    return sorted(anchors)


def _assign_cells_to_anchors(cells: list, anchors: list) -> list:
    """Snap each of a row's detected cells to the nearest column anchor.
    Returns one Cell per anchor (empty spans if nothing landed there)."""
    result = [None] * len(anchors)
    for x0, x1, words in cells:
        best_idx = min(range(len(anchors)), key=lambda i: abs(anchors[i] - x0))
        spans = words_to_spans(words)
        if result[best_idx] is None:
            result[best_idx] = Cell(spans=spans, x0=x0, x1=x1)
        else:
            # two cells snapped to the same column (e.g. a wrapped line) --
            # append rather than silently drop either; each span list was
            # built independently so the join itself needs an explicit
            # space, same reasoning as the word-boundary fix above
            prior = result[best_idx].spans
            if prior and spans:
                prior[-1].text += " "
            result[best_idx] = Cell(
                spans=prior + spans,
                x0=result[best_idx].x0,
                x1=max(result[best_idx].x1, x1),
            )
    return [c if c is not None else Cell(spans=[], x0=anchors[i], x1=anchors[i]) for i, c in enumerate(result)]


def looks_like_table(words: list, min_rows: int = MIN_ROWS_FOR_TABLE,
                      min_dense_row_fraction: float = 0.5) -> bool:
    """Quick check before doing full detection work: does this region have
    the signature of a real data table, as opposed to ordinary prose OR a
    two-column key/value block (e.g. "Bill To" / "Invoice Details" side by
    side)? Recurring column anchors alone isn't enough evidence -- a
    two-column block also produces two recurring x-positions, but its rows
    are sparse (most lines have content in only one of the two columns,
    because the columns are independently-flowing text, not synchronized
    data). A real table has most rows populated across most columns.
    min_dense_row_fraction requires at least half the rows to have every
    detected column filled; tune against your own corpus."""
    rows = _cluster_rows(words)
    if len(rows) < min_rows:
        return False
    rows_of_cells = [_split_row_into_cells(rw) for _, _, rw in rows]
    anchors = _detect_column_anchors(rows_of_cells)
    if len(anchors) < 2:
        return False

    dense_rows = 0
    for cells in rows_of_cells:
        assigned = _assign_cells_to_anchors(cells, anchors)
        if all(c.text.strip() for c in assigned):
            dense_rows += 1
    return (dense_rows / len(rows_of_cells)) >= min_dense_row_fraction


def _detect_row_fill(top: float, bottom: float, rects: list, x0: float = None, x1: float = None) -> tuple:
    """Does a wide, thin-ish rect cover most of this row's height -- AND,
    if x0/x1 are given, actually overlap its horizontal extent? The x
    check matters for content that ISN'T a full-width table row (e.g. one
    line inside a ColumnsBlock cell): verified a highlight rect that only
    covers the middle+right columns of the totals panel was otherwise
    getting applied to the unrelated left column's line sitting at the
    same height, just because they shared a y-range."""
    row_height = bottom - top
    if row_height <= 0 or not rects:
        return None
    for r in rects:
        overlap = min(bottom, r["bottom"]) - max(top, r["top"])
        if overlap <= 0:
            continue
        if overlap / row_height < FILL_ROW_COVERAGE:
            continue
        if x0 is not None and x1 is not None:
            x_overlap = min(x1, r["x1"]) - max(x0, r["x0"])
            if x_overlap <= 0:
                continue
        color = normalize_color(r.get("non_stroking_color") or r.get("fill_color"))
        if color:
            return color
    return None


def detect_table(words: list, column_anchors: list = None, rects: list = None) -> Table:
    """Reconstruct the row/column grid for a region's words. Pass
    column_anchors explicitly to use vector-line-derived boundaries (the
    ruled-table case) instead of inferring them from text alignment. Pass
    rects (the region's fill rectangles) to also detect row background
    colors (e.g. a colored header row or highlighted total row)."""
    rows = _cluster_rows(words)
    rows_of_cells = [(top, bottom, _split_row_into_cells(rw)) for top, bottom, rw in rows]

    anchors = column_anchors if column_anchors is not None else _detect_column_anchors(
        [cells for _, _, cells in rows_of_cells]
    )

    table = Table(column_anchors=anchors)
    for top, bottom, cells in rows_of_cells:
        if anchors:
            assigned = _assign_cells_to_anchors(cells, anchors)
        else:
            assigned = [Cell(spans=words_to_spans(ws), x0=x0, x1=x1) for x0, x1, ws in cells]
        fill_color = _detect_row_fill(top, bottom, rects) if rects else None
        table.rows.append(TableRow(top=top, bottom=bottom, cells=assigned, fill_color=fill_color))
    return table


if __name__ == "__main__":
    import sys
    import pdfplumber
    from region_segmentation import segment_page

    pdf_path = sys.argv[1] if len(sys.argv) > 1 else "Sale.pdf"
    region_index = int(sys.argv[2]) if len(sys.argv) > 2 else None

    with pdfplumber.open(pdf_path) as pdf:
        page = pdf.pages[0]
        regions = segment_page(page)
        targets = [regions[region_index]] if region_index is not None else regions

        for region in targets:
            is_table = looks_like_table(region.words)
            print(f"\n=== region {region.index} (top={region.top:.1f}) "
                  f"{'LOOKS LIKE A TABLE' if is_table else 'not a table'} ===")
            if not is_table:
                continue
            table = detect_table(region.words, rects=region.rects)
            print(f"columns: {[round(a, 1) for a in table.column_anchors]}")
            for row in table.rows:
                cell_texts = [c.text for c in row.cells]
                print(f"  row top={row.top:6.1f} fill={row.fill_color}: {cell_texts}")