"""
region_segmentation.py - Step 4 of the in-house PDF layout engine.

Standalone and self-contained on purpose: it takes a pdfplumber Page and
returns a list of Region objects, with no dependency on docx, pdf2docx, or
anything else in converter.py. Test it against real PDFs before it's wired
into any pipeline.

--- The problem this solves -----------------------------------------------
pdf2docx (and most naive converters) look at a page as one flat stream of
text and try to detect tables directly on it. On a real invoice, that
stream contains several visually distinct blocks that just happen to sit
close together on the page: a header, a title, a two-column bill-to/
invoice-details block, the line-items table, a totals panel, a signature
block. Nothing tells a flat-stream detector where one block ends and the
next begins, so its table detector over-reaches and drags unrelated
content from neighbouring blocks into the "table" -- which is exactly the
bug we found and repaired by hand on the Amiiu Creations invoice.

Region segmentation fixes this *before* table detection ever runs, by
finding the same boundaries a human eye finds instantly: bands of vertical
whitespace that run all the way across the page's content width.

--- Why "all the way across", not per-column -------------------------------
A two-column block (e.g. "Bill To" on the left, "Invoice Details" on the
right) has text somewhere in its y-range on *both* sides, so there is no
row within that block where the full content width is empty -- it never
triggers a boundary, and the block correctly stays one region. Splitting
that region into its left/right columns is a separate, later problem
(column/table detection), not this module's job. This module only finds
the coarse, unambiguous section breaks.

--- Calibration -------------------------------------------------------------
On a real invoice (Amiiu Creations / Vyapar template), the normal
line-to-line gap within a block was 2.4-9.0pt; every true section break
was 11.5pt+, *except* the gap between a table's last item row and its
totals row (12.8pt), which must NOT be split -- it's still the same table.
An adaptive threshold (~1.8x the page's median line gap, floored at 12pt)
separates these correctly: it merges the 12.8pt in-table gap while still
catching every real section break. Tune GAP_MULTIPLIER / MIN_GAP_PT below
against your own corpus if a different document style needs it.
--- Two documents, two different signals ------------------------------------
Whitespace-gap detection alone works well on documents with generous
spacing between sections (invoices). It fails on densely-typeset documents
like resumes, where the gap above a section heading ("TECHNICAL SKILLS")
is barely bigger than the gap between two ordinary bullet lines -- nothing
numeric distinguishes them. What *does* distinguish a heading on a resume:
its font is visibly larger than the surrounding body text, and there's
almost always a rule line directly beneath it.

So a second, independent signal is added: a line is a forced boundary if
its own font size is a clear jump above the page's typical body size, AND
a thin, wide rule sits just beneath it. Both conditions are required
together, deliberately -- font-jump alone would also fire on a document's
big colored title (e.g. "Tax Invoice" on the sample invoice) even when
that title isn't followed by a rule and isn't a boundary worth forcing;
rule-alone would fire on the thin dividers *inside* the invoice's items
table (between the last item row and the totals row) and re-fracture the
exact table this module exists to keep intact. Requiring both at once is
what lets it help the resume case without regressing the invoice case --
verified by testing both together, not assumed.
"""

from dataclasses import dataclass, field

MIN_GAP_PT = 12.0
GAP_MULTIPLIER = 1.8

HEADING_SIZE_DELTA = 1.3      # pt a line's font must exceed body size by
RULE_PROXIMITY_PT = 15.0      # how close beneath a heading a rule must sit
RULE_MAX_HEIGHT_PT = 2.5      # how thin something must be to count as a "rule"
RULE_MIN_WIDTH_RATIO = 0.4    # rule width vs. page content width


@dataclass
class Region:
    index: int
    top: float
    bottom: float
    words: list = field(default_factory=list)
    rects: list = field(default_factory=list)
    lines: list = field(default_factory=list)

    @property
    def text_preview(self) -> str:
        ws = sorted(self.words, key=lambda w: (round(w["top"], 1), w["x0"]))
        return " ".join(w["text"] for w in ws)[:80]


def _merge_into_bands(intervals: list, tolerance: float = 1.5) -> list:
    """Union overlapping/near-touching (top, bottom) intervals into bands.
    Default 1.5pt tolerance absorbs normal sub-pixel/rounding gaps between
    characters on the same visual line without merging distinct lines.
    table_detection.py reuses this with a larger tolerance to cluster a
    table row's fragments (numbers, currency symbols, etc. often land at
    slightly different baselines within what is visually one row)."""
    bands = []
    for top, bottom in sorted(intervals):
        if bands and top <= bands[-1][1] + tolerance:
            bands[-1] = (bands[-1][0], max(bands[-1][1], bottom))
        else:
            bands.append((top, bottom))
    return bands


def _adaptive_gap_threshold(bands: list) -> float:
    gaps = [bands[i][0] - bands[i - 1][1] for i in range(1, len(bands))]
    gaps = [g for g in gaps if g > 0]
    if not gaps:
        return MIN_GAP_PT
    gaps.sort()
    median = gaps[len(gaps) // 2]
    return max(MIN_GAP_PT, GAP_MULTIPLIER * median)


def _body_font_size(words: list) -> float:
    """The page's typical (most common) body text size, weighted by how
    many words are set in it -- robust against a handful of large-font
    words skewing a simple average."""
    from collections import Counter
    counts = Counter(round(w["size"], 1) for w in words)
    return counts.most_common(1)[0][0]


def _collect_rules(page) -> list:
    """Thin, wide drawn elements -- the visual "rule lines" documents use
    to separate sections. Different PDF generators emit these as any of
    page.lines, page.curves, or degenerate (very short) page.rects, so all
    three are checked."""
    rules = []
    for source in (page.lines, page.curves, page.rects):
        for obj in source:
            height = obj["bottom"] - obj["top"]
            width = obj["x1"] - obj["x0"]
            if height <= RULE_MAX_HEIGHT_PT and width > 0:
                rules.append({"top": obj["top"], "bottom": obj["bottom"],
                              "x0": obj["x0"], "x1": obj["x1"]})
    return rules


def _heading_forced_boundaries(bands_with_words: list, rules: list, content_width: float) -> list:
    """y-positions where a heading (font-size jump) sits directly above a
    wide rule -- these are forced region boundaries regardless of how
    small the whitespace gap around them is. Requires font size in the
    per-band word data (pass extra_attrs=['size'] when extracting words)."""
    if not bands_with_words:
        return []

    all_words = [w for _, _, ws in bands_with_words for w in ws]
    if not all_words or "size" not in all_words[0]:
        return []

    body_size = _body_font_size(all_words)
    min_rule_width = RULE_MIN_WIDTH_RATIO * content_width

    forced = []
    for top, bottom, ws in bands_with_words:
        band_max_size = max(w["size"] for w in ws)
        if band_max_size < body_size + HEADING_SIZE_DELTA:
            continue
        has_rule_below = any(
            bottom <= r["top"] <= bottom + RULE_PROXIMITY_PT and (r["x1"] - r["x0"]) >= min_rule_width
            for r in rules
        )
        if has_rule_below:
            forced.append(top - 1)  # boundary just above this heading band
    return forced



def segment_page(page, gap_threshold: float = None) -> list:
    """Split one pdfplumber page into a list of Region objects, in top-to-
    bottom order. Pass gap_threshold to override the adaptive whitespace-
    gap calculation (useful when testing/tuning against a specific
    document style). The heading+rule signal (see module docstring) is
    always applied in addition, since it targets a different failure mode."""
    words = page.extract_words(extra_attrs=["size", "fontname", "non_stroking_color"])
    if not words:
        return []

    intervals = [(w["top"], w["bottom"]) for w in words]
    bands = _merge_into_bands(intervals)
    threshold = gap_threshold if gap_threshold is not None else _adaptive_gap_threshold(bands)

    # y-positions forced by whitespace gaps
    gap_boundaries = [bands[0][0] - 1]
    for i in range(1, len(bands)):
        gap = bands[i][0] - bands[i - 1][1]
        if gap > threshold:
            gap_boundaries.append((bands[i - 1][1] + bands[i][0]) / 2)
    gap_boundaries.append(bands[-1][1] + 1)

    # y-positions forced by a heading-sized line sitting just above a rule
    bands_with_words = []
    for top, bottom in bands:
        ws = [w for w in words if top <= w["top"] < bottom + 0.1]
        bands_with_words.append((top, bottom, ws))
    content_left = min(w["x0"] for w in words)
    content_right = max(w["x1"] for w in words)
    rules = _collect_rules(page)
    heading_boundaries = _heading_forced_boundaries(bands_with_words, rules, content_right - content_left)

    boundaries = sorted(set(gap_boundaries) | set(heading_boundaries))
    # drop any forced boundary that lands too close to an existing one (avoids
    # a near-zero-height sliver region when both signals fire at once)
    cleaned = [boundaries[0]]
    for b in boundaries[1:]:
        if b - cleaned[-1] > 2:
            cleaned.append(b)
    boundaries = cleaned

    regions = []
    for idx in range(len(boundaries) - 1):
        top, bottom = boundaries[idx], boundaries[idx + 1]
        region_words = [w for w in words if top <= w["top"] < bottom]
        if not region_words:
            continue
        rects = [r for r in page.rects if top <= (r["top"] + r["bottom"]) / 2 < bottom]
        lines = [l for l in page.lines if top <= (l["top"] + l["bottom"]) / 2 < bottom]
        regions.append(Region(index=len(regions), top=top, bottom=bottom,
                               words=region_words, rects=rects, lines=lines))
    return regions


# --- Debug visualization ----------------------------------------------------

def render_debug_image(pdf_path: str, page_number: int, regions: list, out_path: str,
                        dpi: int = 150) -> str:
    """Render the page and draw a coloured band + label over each detected
    region, so segmentation can be checked by eye instead of by reading
    coordinates. Uses pypdfium2 (pure Python wheel, bundles its own PDF
    renderer) instead of shelling out to poppler's `pdftoppm` -- no
    system binary or PATH setup needed, which matters on Windows."""
    import pypdfium2 as pdfium

    scale = dpi / 72.0
    pdf = pdfium.PdfDocument(pdf_path)
    try:
        page = pdf[page_number - 1]
        bitmap = page.render(scale=scale)
        img = bitmap.to_pil().convert("RGB")
    finally:
        pdf.close()

    from PIL import ImageDraw, ImageFont
    draw = ImageDraw.Draw(img, "RGBA")
    palette = [
        (255, 0, 0, 40), (0, 128, 255, 40), (0, 180, 0, 40),
        (255, 140, 0, 40), (160, 0, 200, 40), (0, 180, 180, 40),
    ]
    try:
        font = ImageFont.load_default()
    except Exception:
        font = None

    for region in regions:
        color = palette[region.index % len(palette)]
        y0, y1 = region.top * scale, region.bottom * scale
        draw.rectangle([0, y0, img.width, y1], fill=color, outline=color[:3] + (255,), width=2)
        draw.text((4, y0 + 2), f"region {region.index}", fill=(0, 0, 0, 255), font=font)

    img.save(out_path, quality=90)
    return out_path


if __name__ == "__main__":
    import sys
    import pdfplumber

    pdf_path = sys.argv[1] if len(sys.argv) > 1 else "Sale.pdf"
    out_prefix = sys.argv[2] if len(sys.argv) > 2 else "regions_debug"

    with pdfplumber.open(pdf_path) as pdf:
        for i, page in enumerate(pdf.pages, start=1):
            regions = segment_page(page)
            print(f"\n=== Page {i}: {len(regions)} regions ===")
            for r in regions:
                print(f"  region {r.index}: top={r.top:7.1f} bottom={r.bottom:7.1f} "
                      f"words={len(r.words):3d}  {r.text_preview!r}")
            out_path = f"{out_prefix}_p{i}.jpg"
            render_debug_image(pdf_path, i, regions, out_path)
            print(f"  -> wrote {out_path}")
