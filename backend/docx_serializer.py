"""
docx_serializer.py - Step 7 of the in-house PDF layout engine.

Walks a document_model.Document tree (paragraphs, tables, side-by-side
columns) and writes it out with python-docx. This is the mechanical end
of the pipeline -- by the time a PDF reaches this module, all the hard
layout-reconstruction decisions have already been made by steps 4-6;
this just needs to render them faithfully.

--- How each block type is rendered -----------------------------------------
ParagraphBlock -> one Word paragraph, with each Line joined by a real
    line break (w:br via add_run().add_break()) rather than a new
    paragraph, preserving the PDF's original line wrapping (e.g. a
    2-line address) without adding paragraph spacing between lines that
    were never meant to be separate paragraphs.

TableBlock -> a real bordered Word table ("Table Grid" style), one row
    per detected row, one column per detected column anchor. This is a
    genuine data table (dense, most cells filled), so visible grid lines
    are correct here.

ColumnsBlock -> a BORDERLESS single-row Word table, one column per
    detected column, each cell containing that column's lines stacked as
    separate paragraphs. A borderless table is the standard trick for
    side-by-side content in docx (Word has no simpler "flow two text
    blocks side by side" primitive); the invisible grid is what lets
    "Bill To" (left) and "Invoice Details" (right) sit next to each
    other without visually looking like a data table, which pdf2docx's
    single-fused-table approach never distinguished -- exactly the bug
    this whole project exists to fix.

--- Visual formatting -----------------------------------------------------
Each Span (see pdf_style.py) carries bold/italic/color/size/font_name,
extracted per-word from the PDF. Applied here via run.bold, run.italic,
run.font.color.rgb, run.font.size, run.font.name. Row/cell background
fills (e.g. the item table's blue header row) are applied as cell shading
via direct OOXML (python-docx has no shading API) using the same
OxmlElement technique already used for borderless-table borders.

--- Column widths and alignment ---------------------------------------------
table_detection.Table.column_bounds() and document_model.ColumnsBlock's
column_bounds carry the PDF's real per-column x-positions; widths here
are set proportionally from those, scaled to the document's actual
content width (page margins are set to approximate the source PDF's
narrower margins -- verified the source uses ~0.3-0.6in vs Word's 1in
default, which would otherwise squeeze every proportional width down and
undo the point of measuring them). Numeric columns (currency, quantities,
percentages) are right-aligned based on a per-column majority check
across that table's cells, matching how invoices/spreadsheets are
conventionally set -- and matching this specific source PDF.

Known gaps, stated plainly: paragraph/line spacing still uses Word's
defaults rather than the PDF's tighter original spacing (unchanged from
before -- this is why output can still spill a few lines onto a second
page). Vector rule/divider lines from the PDF (e.g. the line under the
invoice header, the line framing a highlighted total) are not yet
reproduced -- captured by extraction, used for row shading detection, but
not drawn as visual dividers in the output.
"""

import re

import docx
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
from docx.shared import Pt, RGBColor, Emu, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH

# Target content width for the generated document, and margins chosen to
# get there on a standard 8.5in page -- approximates this source PDF's
# actual content width (calibrated against the Amiiu invoice: content
# spans ~19.9-566pt of a 612pt-wide page, i.e. much narrower margins than
# Word's 1in default). Tune PAGE_MARGIN_IN against your own corpus; a
# fixed value can't match every source PDF's margins exactly, but a
# closer starting point beats Word's default every time this pipeline
# runs on a similarly narrow-margined document.
PAGE_MARGIN_IN = 0.5

_NUMERIC_RE = re.compile(r"^[₹$€£]?[\s.,\d]+%?\)?\(?[\s.,\d]*%?$")


def _looks_numeric(text: str) -> bool:
    text = text.strip()
    return bool(text) and bool(_NUMERIC_RE.match(text))


def _set_document_margins(doc) -> None:
    section = doc.sections[0]
    section.left_margin = Inches(PAGE_MARGIN_IN)
    section.right_margin = Inches(PAGE_MARGIN_IN)


def _content_width_emu(doc) -> int:
    section = doc.sections[0]
    return section.page_width - section.left_margin - section.right_margin


def _proportional_widths(bounds: list, total_width_emu: int) -> list:
    """Turn a list of (x0, x1) PDF-space bounds into docx column widths
    (EMU) that keep the same relative proportions but fill total_width_emu."""
    raw_widths = [max(x1 - x0, 1.0) for x0, x1 in bounds]
    total_raw = sum(raw_widths)
    return [int(total_width_emu * (w / total_raw)) for w in raw_widths]


def _set_column_widths(table, widths_emu: list) -> None:
    """python-docx requires setting width on both the table's <w:tblGrid>
    columns AND every individual cell for Word to actually respect it --
    setting only one or the other is a common silent no-op."""
    table.autofit = False
    table.allow_autofit = False
    for row in table.rows:
        for idx, cell in enumerate(row.cells):
            if idx < len(widths_emu):
                cell.width = Emu(widths_emu[idx])
    # tblGrid controls the table's own column definitions independent of
    # any individual cell -- without this, Word can still fall back to
    # auto-sizing despite per-cell widths being set.
    tbl = table._tbl
    tblGrid = tbl.tblGrid
    for idx, gridCol in enumerate(tblGrid.findall(qn("w:gridCol"))):
        if idx < len(widths_emu):
            gridCol.set(qn("w:w"), str(Emu(widths_emu[idx]).twips))


def _set_table_borderless(table) -> None:
    """Remove all borders from a table -- used for ColumnsBlock, where the
    table is a layout trick (side-by-side cells), not a visible grid."""
    tbl = table._tbl
    tblPr = tbl.tblPr
    borders = OxmlElement("w:tblBorders")
    for edge in ("top", "left", "bottom", "right", "insideH", "insideV"):
        el = OxmlElement(f"w:{edge}")
        el.set(qn("w:val"), "nil")
        borders.append(el)
    tblPr.append(borders)


def _set_cell_shading(cell, rgb: tuple) -> None:
    """Apply a background fill to one table cell. python-docx has no
    shading API, so this goes through raw OOXML directly (w:tcPr/w:shd)."""
    if not rgb:
        return
    hex_color = "%02X%02X%02X" % rgb
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), hex_color)
    tcPr.append(shd)


def _set_paragraph_shading(paragraph, rgb: tuple) -> None:
    """Same idea as _set_cell_shading, at the paragraph level -- needed
    for a highlighted LINE inside a ColumnsBlock cell (e.g. the invoice's
    "Total" row in its totals panel), where the fill doesn't cover the
    whole cell, just one line within it."""
    if not rgb:
        return
    hex_color = "%02X%02X%02X" % rgb
    pPr = paragraph._p.get_or_add_pPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), hex_color)
    pPr.append(shd)


def _apply_span(run, span) -> None:
    run.bold = span.bold or None
    run.italic = span.italic or None
    if span.color:
        run.font.color.rgb = RGBColor(*span.color)
    if span.size:
        run.font.size = Pt(span.size)
    if span.font_name:
        run.font.name = span.font_name


def _add_line_runs(paragraph, line) -> None:
    for span in line.spans:
        run = paragraph.add_run(span.text)
        _apply_span(run, span)


def _render_paragraph_block(doc, block) -> None:
    p = doc.add_paragraph()
    for i, line in enumerate(block.lines):
        if i > 0:
            p.add_run().add_break()
        _add_line_runs(p, line)


def _render_table_block(doc, block) -> None:
    table = block.table
    n_rows = len(table.rows)
    n_cols = len(table.column_anchors) or (len(table.rows[0].cells) if table.rows else 0)
    if n_rows == 0 or n_cols == 0:
        return
    docx_table = doc.add_table(rows=n_rows, cols=n_cols)
    docx_table.style = "Table Grid"

    # a column is right-aligned if most of its non-empty cells look
    # numeric (currency/quantity/percentage) -- matches how this source
    # PDF (and invoices/spreadsheets generally) actually sets these
    column_is_numeric = []
    for c in range(n_cols):
        cell_texts = [row.cells[c].text for row in table.rows if c < len(row.cells) and row.cells[c].text.strip()]
        numeric_count = sum(1 for t in cell_texts if _looks_numeric(t))
        column_is_numeric.append(bool(cell_texts) and numeric_count / len(cell_texts) >= 0.5)

    for r, row in enumerate(table.rows):
        for c, cell in enumerate(row.cells):
            docx_cell = docx_table.cell(r, c)
            docx_cell.text = ""  # clear the default empty paragraph's placeholder run
            p = docx_cell.paragraphs[0]
            if column_is_numeric[c]:
                p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
            for span in cell.spans:
                run = p.add_run(span.text)
                _apply_span(run, span)
            if row.fill_color:
                _set_cell_shading(docx_cell, row.fill_color)

    bounds = table.column_bounds()
    if bounds:
        widths = _proportional_widths(bounds, _content_width_emu(doc))
        _set_column_widths(docx_table, widths)


def _render_columns_block(doc, block) -> None:
    n_cols = len(block.columns)
    if n_cols == 0:
        return
    docx_table = doc.add_table(rows=1, cols=n_cols)
    _set_table_borderless(docx_table)
    for c, column in enumerate(block.columns):
        cell = docx_table.cell(0, c)
        all_lines = []
        for sub_block in column:
            all_lines.extend(sub_block.lines)
        if not all_lines:
            continue
        p = cell.paragraphs[0]
        _add_line_runs(p, all_lines[0])
        if all_lines[0].fill_color:
            _set_paragraph_shading(p, all_lines[0].fill_color)
        for line in all_lines[1:]:
            p = cell.add_paragraph()
            _add_line_runs(p, line)
            if line.fill_color:
                _set_paragraph_shading(p, line.fill_color)

    if block.column_bounds:
        widths = _proportional_widths(block.column_bounds, _content_width_emu(doc))
        _set_column_widths(docx_table, widths)


def render_document(document, output_path: str) -> str:
    """document is a document_model.Document. Writes output_path and
    returns it."""
    doc = docx.Document()
    _set_document_margins(doc)

    for block in document.blocks:
        block_type = type(block).__name__
        if block_type == "ParagraphBlock":
            _render_paragraph_block(doc, block)
        elif block_type == "TableBlock":
            _render_table_block(doc, block)
        elif block_type == "ColumnsBlock":
            _render_columns_block(doc, block)
        else:
            raise ValueError(f"Unknown block type: {block_type}")

    doc.save(output_path)
    return output_path


if __name__ == "__main__":
    import sys
    from document_model import build_document

    pdf_path = sys.argv[1] if len(sys.argv) > 1 else "Sale.pdf"
    output_path = sys.argv[2] if len(sys.argv) > 2 else "engine_output.docx"

    document = build_document(pdf_path)
    render_document(document, output_path)
    print(f"wrote {output_path} ({len(document.blocks)} blocks)")