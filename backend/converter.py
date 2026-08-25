"""
converter.py - Core conversion logic used by the API.

Word <-> PDF: LibreOffice does docx->pdf; pdf2docx does pdf->docx.
Excel <-> PDF: LibreOffice does xlsx->pdf (with auto column-widening and
               thin cell borders added first, so the exported PDF has a
               real grid instead of ambiguous plain text); pdfplumber
               extracts tables back out of a PDF into an .xlsx workbook.
"""

import os
import re
import shutil
import subprocess
import tempfile
import logging

from docx.oxml import OxmlElement
from docx.oxml.ns import qn


def find_soffice():
    for name in ("soffice", "libreoffice"):
        path = shutil.which(name)
        if path:
            return path
    candidates = [
        "/Applications/LibreOffice.app/Contents/MacOS/soffice",
        r"C:\Program Files\LibreOffice\program\soffice.exe",
    ]
    for c in candidates:
        if os.path.exists(c):
            return c
    return None


def _office_to_pdf(input_path: str, output_path: str) -> str:
    soffice = find_soffice()
    if not soffice:
        raise RuntimeError("LibreOffice (soffice) not found on this server.")

    with tempfile.TemporaryDirectory() as tmpdir:
        cmd = [
            soffice, "--headless", "--norestore",
            "--convert-to", "pdf",
            "--outdir", tmpdir,
            input_path,
        ]
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=180)
        if result.returncode != 0:
            raise RuntimeError(f"LibreOffice conversion failed: {result.stderr}")

        produced = os.path.join(
            tmpdir, os.path.splitext(os.path.basename(input_path))[0] + ".pdf"
        )
        if not os.path.exists(produced):
            raise RuntimeError("Conversion did not produce a PDF.")
        shutil.move(produced, output_path)

    return output_path


def word_to_pdf(input_path: str, output_path: str) -> str:
    return _office_to_pdf(input_path, output_path)


def _find_stream_table_overreach(table) -> int:
    """
    pdf2docx has no drawn table lines to work from on many invoices/receipts
    (common for apps like Vyapar, and for borderless financial statements).
    Its "stream" table detector clusters text into rows purely by shared
    y-position, and has no concept of "the table ended here" -- when
    unrelated content below the real table (e.g. a two-column summary /
    signature block) happens to align at similar y-bands, it gets dragged
    into the same table as more rows, sometimes with content from different
    page regions interleaved into the wrong row/column entirely.

    Detecting this: a real table cell value very rarely repeats identically,
    verbatim, across many rows in the same column. A short alphabetic phrase
    (a name, a sentence fragment, a label) repeating in 4+ rows of one column
    is the fingerprint of this bug, not a coincidence. Purely numeric/currency
    values are excluded, since totals legitimately repeating across a few
    summary rows is normal.

    Returns the row index where the real table ends (i.e. everything from
    this index onward should be treated as corrupted), or len(table.rows) if
    no corruption is detected.
    """
    col_value_rows: dict[int, dict[str, list[int]]] = {}
    for ri, row in enumerate(table.rows):
        for ci, cell in enumerate(row.cells):
            txt = cell.text.strip()
            if len(txt) > 3 and re.search(r"[A-Za-z]{3,}", txt):
                col_value_rows.setdefault(ci, {}).setdefault(txt, []).append(ri)

    truncate_at = len(table.rows)
    for valmap in col_value_rows.values():
        for _val, rowlist in valmap.items():
            if len(rowlist) >= 4:
                truncate_at = min(truncate_at, min(rowlist))
    return truncate_at


def _extract_pdf_tail_as_paragraphs(pdf_path: str, last_good_row_texts: list) -> list:
    """
    Once we know the real table ends at a given row, re-extract everything
    below that point directly from the source PDF instead of trusting the
    (potentially scrambled) leftover table cells -- pdf2docx can interleave
    unrelated column-streams from different page regions into the same row,
    so the corrupted cells aren't just duplicated, they can be genuinely
    mismatched, and aren't safe to reassemble as-is.

    Locates the cutoff y-position by fuzzy-matching the last known-good row's
    cell text against the PDF's own text lines (very high confidence when,
    as is typical, that row is a distinctive "Total" line), then splits
    remaining text below that line into left/right columns using the largest
    horizontal gap in word start-positions, and returns it as a flat list of
    paragraph strings in reading order (left column, then right column).
    Returns an empty list if the cutoff line can't be confidently located,
    so callers can safely skip the repair rather than guess.
    """
    import pdfplumber

    target_tokens = [t for t in last_good_row_texts if t.strip()]
    if not target_tokens:
        return []

    with pdfplumber.open(pdf_path) as pdf:
        page = pdf.pages[0]
        words = page.extract_words()
        if not words:
            return []

        lines: dict[int, list] = {}
        for w in words:
            lines.setdefault(round(w["top"]), []).append(w)

        best_bottom, best_score = None, 0
        for _top, ws in lines.items():
            line_text = " ".join(w["text"] for w in sorted(ws, key=lambda w: w["x0"]))
            norm = line_text.replace(",", "")
            score = sum(1 for tok in target_tokens if tok.replace(",", "") in norm)
            if score > best_score:
                best_score = score
                best_bottom = max(w["bottom"] for w in ws)

        # Require most tokens to match -- a weak/ambiguous match means we
        # can't trust the cutoff, so skip the repair rather than risk cutting
        # in the wrong place.
        if best_bottom is None or best_score < max(2, len(target_tokens) - 1):
            return []

        tail_words = [w for w in words if w["top"] > best_bottom + 2]
        if not tail_words:
            return []

        xs = sorted(set(w["x0"] for w in tail_words))
        split_x = None
        if len(xs) > 1:
            gaps = [(xs[i + 1] - xs[i], xs[i]) for i in range(len(xs) - 1)]
            biggest_gap, gap_start = max(gaps)
            if biggest_gap > 40:  # only split into columns if there's a real gap
                split_x = gap_start + biggest_gap / 2

        def group_lines(word_list):
            grouped: dict[int, list] = {}
            for w in word_list:
                grouped.setdefault(round(w["top"]), []).append(w)
            out = []
            for top in sorted(grouped):
                line_ws = sorted(grouped[top], key=lambda w: w["x0"])
                out.append(" ".join(w["text"] for w in line_ws))
            return out

        if split_x is not None:
            left = [w for w in tail_words if w["x0"] < split_x]
            right = [w for w in tail_words if w["x0"] >= split_x]
            return group_lines(left) + group_lines(right)
        return group_lines(tail_words)


def _repair_pdf2docx_table_overreach(docx_path: str, source_pdf_path: str) -> None:
    """
    Runs the detection + repair described above on every table in the
    converted document, in place. Safe by design: if detection or the PDF
    cutoff match isn't confident, that table is left exactly as pdf2docx
    produced it rather than risking a bad edit.
    """
    import docx as docx_lib

    doc = docx_lib.Document(docx_path)
    changed = False

    for table in doc.tables:
        truncate_at = _find_stream_table_overreach(table)
        if truncate_at >= len(table.rows) or truncate_at == 0:
            continue

        last_good_row_texts = [c.text.strip() for c in table.rows[truncate_at - 1].cells]
        tail_paragraphs = _extract_pdf_tail_as_paragraphs(source_pdf_path, last_good_row_texts)
        if not tail_paragraphs:
            continue  # couldn't confidently locate the cutoff -- leave table untouched

        rows_to_remove = table.rows[truncate_at:]
        tbl_element = table._tbl
        for row in rows_to_remove:
            tbl_element.remove(row._tr)

        # pdf2docx sometimes already correctly extracts some of this same
        # content as separate paragraphs elsewhere in the document (outside
        # the broken table) -- often chunked differently (merged across a
        # tab stop, or split at a different line break) than our own
        # re-extraction, so we compare on normalized substrings rather than
        # exact equality to still catch and skip those duplicates.
        def _norm(s: str) -> str:
            return re.sub(r"\s+", " ", s).strip().lower()

        def _full_paragraph_text(p) -> str:
            # python-docx's Paragraph.text skips run text nested inside
            # w:hyperlink elements -- walk the raw XML instead so hyperlinked
            # text (e.g. a footer link) is still caught by the dedup check.
            return "".join(node.text or "" for node in p._p.iter() if node.tag.endswith("}t"))

        existing_norm = [_norm(_full_paragraph_text(p)) for p in doc.paragraphs]
        existing_norm = [e for e in existing_norm if e]
        deduped = []
        for text in tail_paragraphs:
            n = _norm(text)
            if n and not any(n in existing or existing in n for existing in existing_norm if existing):
                deduped.append(text)
        tail_paragraphs = deduped
        if not tail_paragraphs:
            continue

        # Insert the correctly re-extracted text as plain paragraphs right
        # after the table, in the same position in the document flow.
        anchor = tbl_element
        for text in tail_paragraphs:
            new_p = OxmlElement("w:p")
            run = OxmlElement("w:r")
            t_el = OxmlElement("w:t")
            t_el.set(qn("xml:space"), "preserve")
            t_el.text = text
            run.append(t_el)
            new_p.append(run)
            anchor.addnext(new_p)
            anchor = new_p

        changed = True

    if changed:
        doc.save(docx_path)


_HYPERLINK_RUN_PROP_ORDER = (
    "w:rFonts", "w:b", "w:bCs", "w:i", "w:iCs",
    "w:color", "w:sz", "w:szCs", "w:u",
)


def _fix_malformed_nested_hyperlinks(docx_path: str) -> None:
    """pdf2docx auto-linkifies any text containing "@" as a mailto link --
    correctly for a real email address, but also for false positives like
    a "SGST@2.5%" label. In both cases it emits the link as
    `<w:r><w:rPr>...</w:rPr><w:hyperlink>...</w:hyperlink></w:r>`: a
    <w:hyperlink> nested *inside* a <w:r> run. That's invalid --
    WordprocessingML only allows <w:hyperlink> as a direct child of the
    paragraph (a sibling of runs), never inside one. Word and LibreOffice
    both silently discard schema-invalid content when opening the file, so
    every one of these mis-nested hyperlinks -- and the text inside it --
    disappears on render. This is the actual cause of "missing" text like
    an email address or a GST percentage label in the converted document;
    it is not a missing-style or font issue.

    Fix: hoist each nested <w:hyperlink> out to be a sibling of the run
    that wrongly contains it (restoring valid structure), and copy the
    wrapper run's font (family/size/bold/italic) onto the hyperlink's own
    run so the now-visible text matches the surrounding body text instead
    of falling back to the document's default (usually much larger) size.
    Also ensures a "Hyperlink" character style exists, since pdf2docx
    references one by name but never defines it -- without a definition
    the link would render with default formatting (and, on some readers,
    still fail to display) even after the structural fix.
    """
    import copy
    import docx as docx_lib
    from docx.enum.style import WD_STYLE_TYPE
    from docx.shared import RGBColor

    doc = docx_lib.Document(docx_path)
    changed = False

    for r in list(doc.element.body.iter(qn("w:r"))):
        hyperlinks = [child for child in r if child.tag == qn("w:hyperlink")]
        if not hyperlinks:
            continue

        wrapper_rpr = r.find(qn("w:rPr"))
        donor_props = {}
        if wrapper_rpr is not None:
            for tag in _HYPERLINK_RUN_PROP_ORDER:
                el = wrapper_rpr.find(qn(tag))
                if el is not None:
                    donor_props[tag] = el

        insert_after = r
        for hl in hyperlinks:
            r.remove(hl)
            for inner_r in hl.findall(qn("w:r")):
                inner_rpr = inner_r.find(qn("w:rPr"))
                if inner_rpr is None:
                    inner_rpr = inner_r.makeelement(qn("w:rPr"), {})
                    inner_r.insert(0, inner_rpr)
                existing_tags = {c.tag for c in inner_rpr}
                # keep schema order (rStyle already first if present); only
                # fill in properties the hyperlink run doesn't already set
                for tag in _HYPERLINK_RUN_PROP_ORDER:
                    if tag in donor_props and qn(tag) not in existing_tags:
                        inner_rpr.append(copy.deepcopy(donor_props[tag]))
            insert_after.addnext(hl)
            insert_after = hl
        changed = True

    style_names = {s.name for s in doc.styles}
    if "Hyperlink" not in style_names:
        style = doc.styles.add_style("Hyperlink", WD_STYLE_TYPE.CHARACTER)
        style.base_style = doc.styles["Default Paragraph Font"]
        style.font.color.rgb = RGBColor(0x05, 0x63, 0xC1)
        style.font.underline = True
        changed = True

    if changed:
        doc.save(docx_path)


def _adobe_pdf_to_word(input_path: str, output_path: str) -> str:
    """Convert PDF -> DOCX using Adobe's PDF Services API (real Acrobat
    engine in the cloud, not a heuristic reconstruction) when credentials
    are configured. Requires two environment variables:
        ADOBE_CLIENT_ID
        ADOBE_CLIENT_SECRET
    Free tier: 500 document transactions/month. Raises on any failure
    (missing credentials, network error, quota exhausted, etc.) rather
    than silently returning nothing - the caller (pdf_to_word) is
    responsible for catching that and falling back to the in-house
    pipeline, exactly like the experimental engine's own fallback above."""
    from adobe.pdfservices.operation.auth.service_principal_credentials import ServicePrincipalCredentials
    from adobe.pdfservices.operation.pdf_services import PDFServices
    from adobe.pdfservices.operation.pdf_services_media_type import PDFServicesMediaType
    from adobe.pdfservices.operation.pdfjobs.jobs.export_pdf_job import ExportPDFJob
    from adobe.pdfservices.operation.pdfjobs.params.export_pdf.export_pdf_params import ExportPDFParams
    from adobe.pdfservices.operation.pdfjobs.params.export_pdf.export_pdf_target_format import ExportPDFTargetFormat
    from adobe.pdfservices.operation.pdfjobs.result.export_pdf_result import ExportPDFResult

    client_id = os.environ.get("ADOBE_CLIENT_ID")
    client_secret = os.environ.get("ADOBE_CLIENT_SECRET")
    if not client_id or not client_secret:
        raise RuntimeError("Adobe PDF Services credentials not configured (ADOBE_CLIENT_ID / ADOBE_CLIENT_SECRET).")

    with open(input_path, "rb") as f:
        input_stream = f.read()

    credentials = ServicePrincipalCredentials(client_id=client_id, client_secret=client_secret)
    pdf_services = PDFServices(credentials=credentials)

    input_asset = pdf_services.upload(input_stream=input_stream, mime_type=PDFServicesMediaType.PDF)
    export_pdf_params = ExportPDFParams(target_format=ExportPDFTargetFormat.DOCX)
    export_pdf_job = ExportPDFJob(input_asset=input_asset, export_pdf_params=export_pdf_params)

    location = pdf_services.submit(export_pdf_job)
    pdf_services_response = pdf_services.get_job_result(location, ExportPDFResult)

    result_asset = pdf_services_response.get_result().get_asset()
    stream_asset = pdf_services.get_content(result_asset)

    with open(output_path, "wb") as f:
        f.write(stream_asset.get_input_stream())

    return output_path


def pdf_to_word(input_path: str, output_path: str) -> str:
    # --- Adobe PDF Services API (real Acrobat conversion engine) ---
    # Highest priority when configured: this is Adobe's own conversion
    # engine, not a heuristic reconstruction, so it should be the most
    # accurate option available whenever credentials + quota allow it.
    # Free tier is 500 documents/month - on any failure (no credentials
    # set, network error, or the free quota being exhausted for the
    # month), this falls straight through to the existing pipeline below
    # rather than failing the request, so running out of free Adobe
    # transactions degrades gracefully instead of breaking conversions.
    try:
        return _adobe_pdf_to_word(input_path, output_path)
    except Exception as e:
        logging.exception("Adobe PDF Services failed, falling back to pdf2docx")
    # --- Experimental in-house layout engine (region_segmentation.py +
    # table_detection.py + document_model.py + docx_serializer.py) ---
    # Strictly opt-in: only runs when PDF_ENGINE_EXPERIMENTAL=1 is set in
    # the environment. It has only been validated against a couple of real
    # documents so far (one Vyapar-template invoice, one resume) -- nowhere
    # near enough to trust with real user traffic yet. Leaving this off by
    # default means zero risk to the live site; flip it on deliberately
    # (e.g. for your own manual testing against a wider sample set) rather
    # than as the default path for everyone. On ANY failure -- including a
    # low-confidence/incomplete result -- it falls straight through to the
    # existing pdf2docx pipeline below, so enabling it can only ever ADD a
    # chance of a better result, never remove the safety net.
    if os.environ.get("PDF_ENGINE_EXPERIMENTAL") == "1":
        try:
            import pdfplumber
            from document_model import build_document
            from docx_serializer import render_document

            with pdfplumber.open(input_path) as _pdf:
                page_count = len(_pdf.pages)

            # document_model.build_document only processes page 1 today --
            # multi-page support hasn't been built yet. Silently truncating
            # a multi-page upload to its first page would be worse than the
            # existing pipeline, not better, so only attempt this on
            # single-page documents until that's addressed.
            if page_count == 1:
                document = build_document(input_path)
                if document.blocks:  # empty result -> not worth trusting, fall through
                    render_document(document, output_path)
                    return output_path
        except Exception:
            pass  # fall through to the pdf2docx pipeline below

    from flask import logging
from flask import logging
from pdf2docx import Converter

    cv = Converter(input_path)
    try:
        cv.convert(output_path)
    finally:
        cv.close()

    try:
        # Run before the other repairs: they match/format content by its
        # (now-corrected) text, and hyperlinked text was previously
        # invisible/unreachable inside the malformed structure.
        _fix_malformed_nested_hyperlinks(output_path)
    except Exception:
        # Same safety principle as the repairs below -- never let a
        # best-effort fix take down an otherwise-successful conversion.
        pass

    try:
        _repair_pdf2docx_table_overreach(output_path, input_path)
    except Exception:
        # Repair is a best-effort safety net -- if anything about it fails,
        # fall back to the original pdf2docx output rather than losing the
        # user's conversion entirely.
        pass

    try:
        _restore_precise_pdf_formatting(input_path, output_path)
    except Exception:
        # Same safety principle: a failed cosmetic restore should never
        # break or degrade an otherwise-successful conversion.
        pass

    return output_path


# -- Font-name normalization for the precise formatting restore below -----
# PDF embedded font names are things like "ABCDEF+TimesNewRomanPS-BoldMT" or
# "TrebuchetMS"; this maps the underlying family to the closest real Word
# font name so text keeps a similar look instead of silently collapsing to
# whatever pdf2docx defaulted to (usually Times New Roman for everything).
_PDF_FONT_FAMILY_MAP = {
    "timesnewroman": "Times New Roman",
    "arial": "Arial",
    "trebuchetms": "Trebuchet MS",
    "calibri": "Calibri",
    "verdana": "Verdana",
    "georgia": "Georgia",
    "couriernew": "Courier New",
    "tahoma": "Tahoma",
    "helvetica": "Helvetica",
    "cambria": "Cambria",
    "candara": "Candara",
    "segoeui": "Segoe UI",
    "microsoftsansserif": "Microsoft Sans Serif",
    "comicsansms": "Comic Sans MS",
    "impact": "Impact",
    "palatinolinotype": "Palatino Linotype",
    "bookantiqua": "Book Antiqua",
    "garamond": "Garamond",
}


def _map_pdf_font_to_word_font(pdf_font_name: str) -> str:
    name = re.sub(r"^[A-Z]{6}\+", "", pdf_font_name or "")  # drop subset prefix
    family = re.split(r"[-,]", name)[0]  # drop "-BoldMT" / "-Italic" style suffixes
    key = re.sub(r"(bold|italic|oblique|regular|mt|ps)", "", family, flags=re.I)
    key = re.sub(r"[^a-zA-Z]", "", key).lower()
    return _PDF_FONT_FAMILY_MAP.get(key, family or "Calibri")


def _restore_precise_pdf_formatting(pdf_path: str, docx_path: str) -> None:
    """pdf2docx reliably gets running text right but loses three things on
    real-world PDFs: it collapses most fonts down to one default, it never
    marks text as underlined, and it drops solid background fills used for
    highlighted rows (e.g. a 'Total' bar). Rather than pattern-matching
    specific English label text, this reads the *actual* per-line font and
    the *actual* vector rule-lines/fills straight from the source PDF via
    PyMuPDF, then matches each PDF line to its corresponding paragraph (or
    table cell, since _repair_pdf2docx_table_overreach may have turned a
    table row back into a plain paragraph) by normalized text content, so
    it generalizes to any PDF layout rather than just this one template.
    Best-effort: any line pdf2docx restructured too heavily to match by
    text is simply left with pdf2docx's own formatting."""
    import fitz
    import docx as docx_lib
    from collections import Counter, defaultdict

    def _normalize(text: str) -> str:
        return re.sub(r"\s+", " ", text).strip().lower()

    def _rgb_to_hex(rgb) -> str:
        return "".join(f"{max(0, min(255, round(v * 255))):02X}" for v in rgb)

    # 1) Read every real text line's dominant font/weight and match it
    # against nearby vector drawings to classify each as an underline rule
    # (thin, runs along the line's baseline) or a background fill (tall
    # enough to sit behind the whole line), using the line's own color.
    line_styles = defaultdict(list)
    pdf_doc = fitz.open(pdf_path)
    for page in pdf_doc:
        rects = []
        for dr in page.get_drawings():
            if not dr.get("fill"):
                continue
            rect = dr.get("rect")
            if rect is None or rect.height <= 0 or rect.width <= 0:
                continue
            rects.append({"rect": rect, "height": rect.height, "hex": _rgb_to_hex(dr["fill"])})

        for block in page.get_text("dict")["blocks"]:
            if block.get("type") != 0:
                continue
            for line in block["lines"]:
                spans = line["spans"]
                text = "".join(s["text"] for s in spans)
                key = _normalize(text)
                if not key:
                    continue

                font_counter = Counter()
                bold = italic = False
                for s in spans:
                    n = max(1, len(s["text"]))
                    font_counter[s["font"]] += n
                    if "bold" in s["font"].lower() or (s["flags"] & 16):
                        bold = True
                    if "italic" in s["font"].lower() or "oblique" in s["font"].lower() or (s["flags"] & 2):
                        italic = True
                dom_font = font_counter.most_common(1)[0][0]

                lx0, ltop, lx1, lbot = line["bbox"]
                line_width = lx1 - lx0
                underline, bg_hex = False, None
                for r in rects:
                    rx0, rtop, rx1, rbot = r["rect"]
                    overlap = min(lx1, rx1) - max(lx0, rx0)
                    if overlap <= 0 or line_width <= 0:
                        continue
                    overlap_ratio = overlap / line_width
                    if r["height"] <= 2.5 and overlap_ratio > 0.3 and 0 <= (rtop - lbot) <= 4:
                        underline = True
                    elif r["height"] > 2.5 and overlap_ratio > 0.5 and rtop <= lbot and rbot >= ltop:
                        bg_hex = r["hex"]

                line_styles[key].append({
                    "font": _map_pdf_font_to_word_font(dom_font),
                    "bold": bold,
                    "italic": italic,
                    "underline": underline,
                    "bg_hex": bg_hex,
                })
    pdf_doc.close()
    if not line_styles:
        return

    # 2) Walk the converted docx and apply each match. Paragraph text is
    # split back into per-line groups on <w:br/> run boundaries (pdf2docx
    # emits one of these per source line), matched in document order
    # against same-text PDF lines (a dict of lists, popped FIFO, so
    # repeated lines like two "Total" rows still line up correctly).
    def _line_groups(paragraph):
        groups, current = [], []
        for run in paragraph.runs:
            if run.text == "\n" and run._r.find(qn("w:br")) is not None:
                if current:
                    groups.append(current)
                current = []
                continue
            current.append(run)
        if current:
            groups.append(current)
        return groups

    def _set_font(run, font_name):
        run.font.name = font_name
        rPr = run._r.get_or_add_rPr()
        rFonts = rPr.find(qn("w:rFonts"))
        if rFonts is None:
            rFonts = OxmlElement("w:rFonts")
            rPr.append(rFonts)
        for attr in ("w:ascii", "w:hAnsi", "w:eastAsia", "w:cs"):
            rFonts.set(qn(attr), font_name)

    def _shade_paragraph(paragraph, hex_c):
        pPr = paragraph._p.get_or_add_pPr()
        if pPr.find(qn("w:shd")) is not None:
            return
        shd = OxmlElement("w:shd")
        shd.set(qn("w:val"), "clear")
        shd.set(qn("w:color"), "auto")
        shd.set(qn("w:fill"), hex_c)
        pPr.append(shd)

    def _shade_cell(cell, hex_c):
        tcPr = cell._tc.get_or_add_tcPr()
        if tcPr.find(qn("w:shd")) is not None:
            return
        shd = OxmlElement("w:shd")
        shd.set(qn("w:val"), "clear")
        shd.set(qn("w:color"), "auto")
        shd.set(qn("w:fill"), hex_c)
        tcPr.append(shd)

    def _process_paragraph(paragraph, shade_fn):
        for group in _line_groups(paragraph):
            text = "".join(r.text for r in group)
            bucket = line_styles.get(_normalize(text))
            if not bucket:
                continue
            style = bucket.pop(0)
            for run in group:
                if run.text and run.text != "\n":
                    _set_font(run, style["font"])
                    if style["bold"]:
                        run.font.bold = True
                    if style["italic"]:
                        run.font.italic = True
                    run.font.underline = style["underline"]
            if style["bg_hex"]:
                shade_fn(paragraph, style["bg_hex"])

    d = docx_lib.Document(docx_path)
    for p in d.paragraphs:
        _process_paragraph(p, _shade_paragraph)
    for t in d.tables:
        for row in t.rows:
            for cell in row.cells:
                for p in cell.paragraphs:
                    _process_paragraph(p, lambda para, hex_c, c=cell: _shade_cell(c, hex_c))
    d.save(docx_path)


def _autofit_and_border_xlsx(input_path, working_copy_path):
    """Widen columns that would otherwise get clipped on PDF export, and
    add thin borders so the exported PDF has a real grid - which makes
    pdf_to_excel's extraction exact instead of guesswork."""
    import openpyxl
    from openpyxl.styles import Border, Side

    thin = Side(style="thin")
    border = Border(left=thin, right=thin, top=thin, bottom=thin)

    wb = openpyxl.load_workbook(input_path)
    for ws in wb.worksheets:
        for col_cells in ws.columns:
            longest = max((len(str(c.value)) for c in col_cells if c.value is not None), default=0)
            if longest == 0:
                continue
            col_letter = col_cells[0].column_letter
            target_width = max(longest + 2, 8)
            current = ws.column_dimensions[col_letter].width
            if current is None or current < target_width:
                ws.column_dimensions[col_letter].width = target_width

        if ws.dimensions and ws.dimensions != "A1:A1":
            for row in ws.iter_rows():
                for cell in row:
                    if cell.value is not None:
                        cell.border = border

    wb.save(working_copy_path)
    return working_copy_path


def excel_to_pdf(input_path: str, output_path: str) -> str:
    with tempfile.TemporaryDirectory() as tmpdir:
        widened = os.path.join(tmpdir, os.path.basename(input_path))
        try:
            _autofit_and_border_xlsx(input_path, widened)
            source = widened
        except Exception:
            source = input_path
        return _office_to_pdf(source, output_path)


def _extract_table_from_words(words, row_tolerance=4):
    """Fallback table reconstruction for PDFs with no visible ruling lines."""
    if not words:
        return []

    rows = {}
    for w in words:
        key = round(w["top"] / row_tolerance)
        rows.setdefault(key, []).append(w)

    row_keys = sorted(rows.keys())
    ordered_rows = [sorted(rows[k], key=lambda w: w["x0"]) for k in row_keys]
    if not ordered_rows:
        return []

    ncols = len(ordered_rows[0])
    if ncols == 0:
        return []

    def row_to_cells(row_words):
        cells = [dict(w) for w in row_words]
        while len(cells) > ncols:
            gaps = [cells[i + 1]["x0"] - cells[i]["x1"] for i in range(len(cells) - 1)]
            i = gaps.index(min(gaps))
            merged_text = cells[i]["text"] + " " + cells[i + 1]["text"]
            cells[i] = {"text": merged_text, "x0": cells[i]["x0"], "x1": cells[i + 1]["x1"]}
            del cells[i + 1]
        while len(cells) < ncols:
            cells.append({"text": "", "x0": None, "x1": None})
        return cells

    rows_of_cells = [row_to_cells(r) for r in ordered_rows]

    if len(rows_of_cells) < 2 or ncols < 2:
        return []

    for col in range(ncols):
        x0s = [row[col]["x0"] for row in rows_of_cells if row[col]["x0"] is not None]
        if len(x0s) < 2:
            continue
        if max(x0s) - min(x0s) > 12:
            return []

    return [[c["text"] for c in row] for row in rows_of_cells]


def pdf_to_excel(input_path: str, output_path: str) -> str:
    import pdfplumber
    import pandas as pd

    page_frames = {}
    with pdfplumber.open(input_path) as pdf:
        for page_num, page in enumerate(pdf.pages, start=1):
            tables = page.extract_tables()
            frames = []

            if tables:
                for table in tables:
                    if not table or len(table) < 1:
                        continue
                    header, *rows = table
                    frames.append(pd.DataFrame(rows, columns=header))
            else:
                words = page.extract_words()
                table = _extract_table_from_words(words)
                if len(table) > 1:
                    header, *rows = table
                    frames.append(pd.DataFrame(rows, columns=header))

            if frames:
                page_frames[page_num] = frames

    if not page_frames:
        raise RuntimeError(
            "No tables were found in this PDF. Excel conversion only works "
            "on PDFs that actually contain tabular data."
        )

    with pd.ExcelWriter(output_path, engine="openpyxl") as writer:
        for page_num, frames in page_frames.items():
            sheet_name = f"Page{page_num}"[:31]
            start_row = 0
            for df in frames:
                df.to_excel(writer, sheet_name=sheet_name, index=False, startrow=start_row)
                start_row += len(df) + 2

    return output_path


def merge_pdfs(input_paths: list, output_path: str) -> str:
    """Combine multiple PDFs into one, in the given order."""
    from pypdf import PdfWriter

    writer = PdfWriter()
    for path in input_paths:
        writer.append(path)
    with open(output_path, "wb") as f:
        writer.write(f)
    return output_path


def split_pdf(input_path: str, output_path: str, start_page: int, end_page: int) -> str:
    """Extract a page range (1-indexed, inclusive) into a new PDF."""
    from pypdf import PdfReader, PdfWriter

    reader = PdfReader(input_path)
    total_pages = len(reader.pages)

    if start_page < 1 or end_page < 1:
        raise ValueError("Page numbers must be 1 or greater.")
    if start_page > total_pages:
        raise ValueError(f"This PDF only has {total_pages} page(s).")
    if end_page > total_pages:
        end_page = total_pages
    if start_page > end_page:
        raise ValueError("Start page must be less than or equal to end page.")

    writer = PdfWriter()
    for i in range(start_page - 1, end_page):
        writer.add_page(reader.pages[i])

    with open(output_path, "wb") as f:
        writer.write(f)
    return output_path


def compress_pdf(input_path: str, output_path: str, image_quality: int = 60, max_dimension: int = 1600) -> str:
    """Shrink a PDF's file size by re-encoding its embedded images at a
    lower quality/resolution and compressing internal object streams.
    Text and vector content are left untouched - only raster images (the
    usual cause of PDF bloat) are recompressed."""
    import io
    import pikepdf
    from PIL import Image

    pdf = pikepdf.open(input_path)

    for page in pdf.pages:
        if "/Resources" not in page or "/XObject" not in page.Resources:
            continue
        xobjects = page.Resources.XObject
        for name in list(xobjects.keys()):
            obj = xobjects[name]
            if obj.get("/Subtype") != pikepdf.Name("/Image"):
                continue
            try:
                pdf_image = pikepdf.PdfImage(obj)
                pil_image = pdf_image.as_pil_image()
            except Exception:
                continue  # unsupported image encoding - leave it as-is

            # Downscale oversized images
            w, h = pil_image.size
            if max(w, h) > max_dimension:
                scale = max_dimension / max(w, h)
                pil_image = pil_image.resize((int(w * scale), int(h * scale)), Image.LANCZOS)

            if pil_image.mode not in ("RGB", "L"):
                pil_image = pil_image.convert("RGB")

            buf = io.BytesIO()
            pil_image.save(buf, format="JPEG", quality=image_quality, optimize=True)
            buf.seek(0)

            try:
                new_image = pikepdf.PdfImage.make_image(pdf, buf.read(), pil_image.size)
            except AttributeError:
                # Fallback for pikepdf versions without make_image helper:
                # replace the stream data directly with a DCTDecode (JPEG) filter.
                obj.write(buf.getvalue(), filter=pikepdf.Name("/DCTDecode"))
                obj.Width = pil_image.width
                obj.Height = pil_image.height
                obj.ColorSpace = pikepdf.Name("/DeviceRGB") if pil_image.mode == "RGB" else pikepdf.Name("/DeviceGray")
                obj.BitsPerComponent = 8
                continue

            xobjects[name] = new_image

    pdf.save(output_path, compress_streams=True, object_stream_mode=pikepdf.ObjectStreamMode.generate)
    pdf.close()
    return output_path


def unlock_pdf(input_path: str, output_path: str, password: str) -> str:
    """Remove password protection from a PDF, given the correct password."""
    from pypdf import PdfReader, PdfWriter
    from pypdf.errors import FileNotDecryptedError

    reader = PdfReader(input_path)
    if reader.is_encrypted:
        result = reader.decrypt(password)
        if result == 0:
            raise ValueError("Incorrect password.")

    writer = PdfWriter()
    for page in reader.pages:
        writer.add_page(page)

    with open(output_path, "wb") as f:
        writer.write(f)
    return output_path


def protect_pdf(input_path: str, output_path: str, password: str) -> str:
    """Add password protection to a PDF."""
    from pypdf import PdfReader, PdfWriter

    if not password:
        raise ValueError("Password cannot be empty.")

    reader = PdfReader(input_path)
    writer = PdfWriter()
    for page in reader.pages:
        writer.add_page(page)

    writer.encrypt(user_password=password, algorithm="AES-256")

    with open(output_path, "wb") as f:
        writer.write(f)
    return output_path


def watermark_pdf(input_path: str, output_path: str, text: str, opacity: float = 0.3) -> str:
    """Stamp a diagonal text watermark across every page."""
    import io
    from pypdf import PdfReader, PdfWriter
    from reportlab.pdfgen import canvas
    from reportlab.lib.colors import Color

    reader = PdfReader(input_path)
    writer = PdfWriter()

    for page in reader.pages:
        page_width = float(page.mediabox.width)
        page_height = float(page.mediabox.height)

        buf = io.BytesIO()
        c = canvas.Canvas(buf, pagesize=(page_width, page_height))
        c.saveState()
        c.translate(page_width / 2, page_height / 2)
        c.rotate(45)
        c.setFillColor(Color(0.5, 0.5, 0.5, alpha=opacity))
        font_size = max(24, min(page_width, page_height) / 10)
        c.setFont("Helvetica-Bold", font_size)
        c.drawCentredString(0, 0, text)
        c.restoreState()
        c.save()
        buf.seek(0)

        watermark_reader = PdfReader(buf)
        page.merge_page(watermark_reader.pages[0])
        writer.add_page(page)

    with open(output_path, "wb") as f:
        writer.write(f)
    return output_path


def generate_qr_code(data: str, output_path: str, box_size: int = 10, fill_color: str = "black", back_color: str = "white") -> str:
    """Generate a QR code PNG encoding the given text/URL."""
    import qrcode

    if not data or not data.strip():
        raise ValueError("QR code content cannot be empty.")

    qr = qrcode.QRCode(
        version=None,  # auto-size to fit the data
        error_correction=qrcode.constants.ERROR_CORRECT_M,
        box_size=box_size,
        border=4,
    )
    qr.add_data(data)
    qr.make(fit=True)

    img = qr.make_image(fill_color=fill_color, back_color=back_color)
    img.save(output_path)
    return output_path


def extract_pdf_text(input_path: str, max_chars: int = 100_000) -> str:
    """Pull all text out of a PDF for use as AI context. Capped at
    max_chars so a huge PDF can't blow past the model's context window
    or balloon token usage on the free tier."""
    import pdfplumber

    text_parts = []
    total_len = 0
    with pdfplumber.open(input_path) as pdf:
        for page in pdf.pages:
            page_text = page.extract_text() or ""
            text_parts.append(page_text)
            total_len += len(page_text)
            if total_len >= max_chars:
                break

    full_text = "\n\n".join(text_parts)
    if len(full_text) > max_chars:
        full_text = full_text[:max_chars] + "\n\n[... document truncated for length ...]"

    if not full_text.strip():
        raise ValueError(
            "No text could be extracted from this PDF. It may be a scanned "
            "image without a text layer - Chat with PDF only works on PDFs "
            "with selectable text."
        )
    return full_text


def chat_with_pdf(document_text: str, question: str, api_key: str) -> str:
    """Answer a question about a PDF's contents using Google's Gemini API.
    document_text should already be extracted (see extract_pdf_text) so
    that a multi-turn conversation doesn't need to re-parse the PDF on
    every question."""
    from google import genai

    if not question or not question.strip():
        raise ValueError("Question cannot be empty.")
    if not api_key:
        raise RuntimeError(
            "No Gemini API key configured on the server (GEMINI_API_KEY env var missing)."
        )

    client = genai.Client(api_key=api_key)

    prompt = (
        "You are answering questions about a specific document. Only use "
        "the document text below to answer - if the answer isn't in the "
        "document, say so clearly rather than guessing.\n\n"
        "--- DOCUMENT START ---\n"
        f"{document_text}\n"
        "--- DOCUMENT END ---\n\n"
        f"Question: {question}"
    )

    response = client.models.generate_content(
        model="gemini-2.0-flash",
        contents=prompt,
    )
    return response.text


def images_to_pdf(input_paths: list, output_path: str) -> str:
    """Combine one or more images (jpg/png/etc.) into a single PDF, one
    image per page, in the given order."""
    from PIL import Image

    if not input_paths:
        raise ValueError("At least one image is required.")

    images = []
    for path in input_paths:
        img = Image.open(path)
        if img.mode not in ("RGB", "L"):
            img = img.convert("RGB")
        images.append(img)

    first, rest = images[0], images[1:]
    first.save(output_path, save_all=True, append_images=rest)
    return output_path


def pdf_to_images(input_path: str, output_dir: str, dpi: int = 150, fmt: str = "png") -> list:
    """Render every page of a PDF to a separate image file. Returns the
    list of output file paths, one per page, in page order."""
    import fitz
    import os

    doc = fitz.open(input_path)
    if doc.page_count == 0:
        raise ValueError("This PDF has no pages.")

    output_paths = []
    for i, page in enumerate(doc):
        pix = page.get_pixmap(dpi=dpi)
        out_path = os.path.join(output_dir, f"page_{i + 1}.{fmt}")
        pix.save(out_path)
        output_paths.append(out_path)

    doc.close()
    return output_paths


def compress_image(input_path: str, output_path: str, quality: int = 60, max_dimension: int = None) -> str:
    """Shrink an image's file size by re-encoding as JPEG at a lower
    quality, and optionally downscaling if it exceeds max_dimension."""
    from PIL import Image

    img = Image.open(input_path)
    if img.mode not in ("RGB", "L"):
        img = img.convert("RGB")

    if max_dimension:
        w, h = img.size
        if max(w, h) > max_dimension:
            scale = max_dimension / max(w, h)
            img = img.resize((int(w * scale), int(h * scale)), Image.LANCZOS)

    img.save(output_path, format="JPEG", quality=quality, optimize=True)
    return output_path


def upscale_image(input_path: str, output_path: str, scale_factor: float = 2.0) -> str:
    """Increase an image's resolution using high-quality Lanczos
    resampling plus a mild sharpening pass. Note: this is classic
    upscaling, not AI super-resolution - it enlarges cleanly without
    introducing artifacts, but it cannot invent detail that was never in
    the original image."""
    from PIL import Image, ImageFilter

    if scale_factor <= 1.0:
        raise ValueError("Scale factor must be greater than 1.0 to upscale.")
    if scale_factor > 4.0:
        raise ValueError("Scale factor cannot exceed 4x (to keep processing time and file size reasonable).")

    img = Image.open(input_path)
    if img.mode not in ("RGB", "L", "RGBA"):
        img = img.convert("RGB")

    w, h = img.size
    new_size = (int(w * scale_factor), int(h * scale_factor))

    # Cap absolute output size to avoid runaway memory use on huge inputs
    max_total_pixels = 40_000_000  # ~40MP
    if new_size[0] * new_size[1] > max_total_pixels:
        raise ValueError(
            f"Requested output size ({new_size[0]}x{new_size[1]}) is too large. "
            "Try a smaller scale factor or a smaller source image."
        )

    upscaled = img.resize(new_size, Image.LANCZOS)
    sharpened = upscaled.filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))

    save_kwargs = {}
    fmt = (img.format or "PNG").upper()
    if fmt in ("JPEG", "JPG"):
        save_kwargs = {"quality": 95, "optimize": True}
        if sharpened.mode == "RGBA":
            sharpened = sharpened.convert("RGB")

    sharpened.save(output_path, **save_kwargs)
    return output_path


def pptx_to_pdf(input_path: str, output_path: str) -> str:
    """Convert a PowerPoint file to PDF using the same LibreOffice engine
    already used for Word and Excel."""
    return _office_to_pdf(input_path, output_path)


def pdf_to_pptx(input_path: str, output_path: str, dpi: int = 150) -> str:
    """Convert a PDF into a PowerPoint file by rendering each page as a
    high-resolution image and placing one image per slide, sized to fill
    the slide exactly.

    Note: this produces a visually faithful presentation that opens and
    presents correctly in PowerPoint/Google Slides, but the text on each
    slide is NOT selectable or editable - each slide is really a picture.
    There is no reliable way to reconstruct genuinely editable text boxes
    and shapes from an arbitrary PDF's layout; every converter that claims
    to do this either produces exactly this kind of image-based result
    under the hood, or badly mangles complex layouts trying to guess at
    "real" shapes."""
    import fitz
    from pptx import Presentation
    from pptx.util import Emu

    doc = fitz.open(input_path)
    if doc.page_count == 0:
        raise ValueError("This PDF has no pages.")

    prs = Presentation()
    # EMU (English Metric Units) - the unit python-pptx uses for sizing
    EMU_PER_INCH = 914400

    with tempfile.TemporaryDirectory() as tmpdir:
        blank_layout = prs.slide_layouts[6]  # fully blank layout

        for i, page in enumerate(doc):
            pix = page.get_pixmap(dpi=dpi)
            img_path = os.path.join(tmpdir, f"page_{i}.png")
            pix.save(img_path)

            page_width_in = page.rect.width / 72  # PDF points -> inches
            page_height_in = page.rect.height / 72

            if i == 0:
                prs.slide_width = Emu(int(page_width_in * EMU_PER_INCH))
                prs.slide_height = Emu(int(page_height_in * EMU_PER_INCH))

            slide = prs.slides.add_slide(blank_layout)
            slide.shapes.add_picture(
                img_path, 0, 0,
                width=prs.slide_width, height=prs.slide_height,
            )

        prs.save(output_path)

    doc.close()
    return output_path


def powerpoint_to_pdf(input_path: str, output_path: str) -> str:
    """Convert a .pptx to .pdf using the same LibreOffice engine as
    Word/Excel conversion."""
    return _office_to_pdf(input_path, output_path)


def pdf_to_powerpoint(input_path: str, output_path: str, dpi: int = 150) -> str:
    """Convert a PDF into a .pptx, one slide per page.

    Honesty note: LibreOffice has no PDF->PPTX export filter at all, and
    there is no reliable way to reconstruct fully editable text boxes
    from an arbitrary PDF's layout. This renders each page as a
    high-quality image and places it as a full-slide picture - visually
    identical to the original, but the text on each slide is not
    editable. This is the same practical tradeoff most PDF-to-PowerPoint
    tools make under the hood for anything beyond simple text PDFs.
    """
    import tempfile
    from pptx import Presentation
    from pptx.util import Emu
    from PIL import Image

    with tempfile.TemporaryDirectory() as tmpdir:
        image_paths = pdf_to_images(input_path, tmpdir, dpi=dpi)

        prs = Presentation()
        prs.slide_width = Emu(12192000)   # 16:9 widescreen
        prs.slide_height = Emu(6858000)
        blank_layout = prs.slide_layouts[6]

        for img_path in image_paths:
            slide = prs.slides.add_slide(blank_layout)
            img = Image.open(img_path)
            img_w, img_h = img.size
            aspect = img_w / img_h
            slide_aspect = prs.slide_width / prs.slide_height

            if aspect > slide_aspect:
                w = prs.slide_width
                h = int(w / aspect)
            else:
                h = prs.slide_height
                w = int(h * aspect)

            left = (prs.slide_width - w) // 2
            top = (prs.slide_height - h) // 2
            slide.shapes.add_picture(img_path, left, top, width=w, height=h)

        prs.save(output_path)

    return output_path


# ---------------------------------------------------------------------------
# Newer PDF tools: remove/organize/extract pages, scan (OCR), repair,
# html->pdf, page numbers, crop, translate, pdf->markdown, redact.
# ---------------------------------------------------------------------------

def remove_pages(input_path: str, output_path: str, pages_to_remove: list) -> str:
    """Delete the given pages (1-indexed) and keep the rest, in order."""
    from pypdf import PdfReader, PdfWriter

    if not pages_to_remove:
        raise ValueError("Please specify at least one page to remove.")

    reader = PdfReader(input_path)
    total_pages = len(reader.pages)
    remove_set = set()
    for p in pages_to_remove:
        if p < 1 or p > total_pages:
            raise ValueError(f"Page {p} is out of range - this PDF has {total_pages} page(s).")
        remove_set.add(p)

    if len(remove_set) == total_pages:
        raise ValueError("Cannot remove every page from the PDF.")

    writer = PdfWriter()
    for i, page in enumerate(reader.pages, start=1):
        if i not in remove_set:
            writer.add_page(page)

    with open(output_path, "wb") as f:
        writer.write(f)
    return output_path


def organize_pdf(input_path: str, output_path: str, page_order: list) -> str:
    """Rebuild a PDF using an explicit new page order (1-indexed). Pages
    can be reordered, dropped (by omitting them), or repeated - this
    powers a drag-and-drop 'Organize PDF' UI where the user rearranges
    page thumbnails and/or deletes some."""
    from pypdf import PdfReader, PdfWriter

    if not page_order:
        raise ValueError("Please provide the new page order.")

    reader = PdfReader(input_path)
    total_pages = len(reader.pages)

    writer = PdfWriter()
    for p in page_order:
        if p < 1 or p > total_pages:
            raise ValueError(f"Page {p} is out of range - this PDF has {total_pages} page(s).")
        writer.add_page(reader.pages[p - 1])

    with open(output_path, "wb") as f:
        writer.write(f)
    return output_path


def extract_pages(input_path: str, output_path: str, pages: list) -> str:
    """Pull out an arbitrary set of pages (1-indexed, any order,
    duplicates allowed) into a new PDF."""
    from pypdf import PdfReader, PdfWriter

    if not pages:
        raise ValueError("Please specify at least one page to extract.")

    reader = PdfReader(input_path)
    total_pages = len(reader.pages)

    writer = PdfWriter()
    for p in pages:
        if p < 1 or p > total_pages:
            raise ValueError(f"Page {p} is out of range - this PDF has {total_pages} page(s).")
        writer.add_page(reader.pages[p - 1])

    with open(output_path, "wb") as f:
        writer.write(f)
    return output_path


def repair_pdf(input_path: str, output_path: str) -> str:
    """Attempt to fix a corrupted or malformed PDF by re-parsing it with
    pikepdf (built on qpdf, which repairs broken cross-reference tables,
    broken object streams, and other structural issues) and writing out
    a clean copy."""
    import pikepdf

    try:
        pdf = pikepdf.open(input_path)
    except Exception as e:
        raise ValueError(f"This PDF is too damaged to repair automatically: {e}")

    pdf.save(output_path)
    pdf.close()
    return output_path


def html_to_pdf(input_path: str, output_path: str) -> str:
    """Convert an HTML file to PDF using the same LibreOffice engine used
    for Word/Excel/PowerPoint conversion."""
    return _office_to_pdf(input_path, output_path)


def add_page_numbers(
    input_path: str,
    output_path: str,
    position: str = "bottom-center",
    start_at: int = 1,
    font_size: int = 11,
) -> str:
    """Stamp a page number onto every page of a PDF."""
    import io
    from pypdf import PdfReader, PdfWriter
    from reportlab.pdfgen import canvas

    valid_positions = {
        "bottom-center", "bottom-left", "bottom-right",
        "top-center", "top-left", "top-right",
    }
    if position not in valid_positions:
        raise ValueError(f"Position must be one of: {', '.join(sorted(valid_positions))}")

    reader = PdfReader(input_path)
    writer = PdfWriter()

    for i, page in enumerate(reader.pages):
        page_width = float(page.mediabox.width)
        page_height = float(page.mediabox.height)
        number = start_at + i

        buf = io.BytesIO()
        c = canvas.Canvas(buf, pagesize=(page_width, page_height))
        c.setFont("Helvetica", font_size)
        margin = 24
        label = str(number)

        y = margin if "bottom" in position else page_height - margin

        if "center" in position:
            c.drawCentredString(page_width / 2, y, label)
        elif "left" in position:
            c.drawString(margin, y, label)
        else:
            c.drawRightString(page_width - margin, y, label)

        c.save()
        buf.seek(0)

        overlay_reader = PdfReader(buf)
        page.merge_page(overlay_reader.pages[0])
        writer.add_page(page)

    with open(output_path, "wb") as f:
        writer.write(f)
    return output_path


def crop_pdf(input_path: str, output_path: str, left: float = 0, top: float = 0, right: float = 0, bottom: float = 0) -> str:
    """Trim a fixed margin (in points - 72pt = 1 inch) off each side of
    every page."""
    from pypdf import PdfReader, PdfWriter
    from pypdf.generic import RectangleObject

    if any(m < 0 for m in (left, top, right, bottom)):
        raise ValueError("Margins cannot be negative.")

    reader = PdfReader(input_path)
    writer = PdfWriter()

    for page in reader.pages:
        box = page.mediabox
        new_left = float(box.left) + left
        new_bottom = float(box.bottom) + bottom
        new_right = float(box.right) - right
        new_top = float(box.top) - top

        if new_right <= new_left or new_top <= new_bottom:
            raise ValueError("Crop margins are too large for this page size.")

        rect = RectangleObject((new_left, new_bottom, new_right, new_top))
        page.mediabox = rect
        page.cropbox = rect
        writer.add_page(page)

    with open(output_path, "wb") as f:
        writer.write(f)
    return output_path


def translate_pdf(input_path: str, output_path: str, target_language: str, api_key: str) -> str:
    """Extract a PDF's text, translate it into the target language using
    Gemini, and lay the translation out as a new PDF."""
    from google import genai
    from reportlab.lib.pagesizes import A4
    from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
    from reportlab.lib.styles import getSampleStyleSheet
    from reportlab.lib.units import inch
    from xml.sax.saxutils import escape

    if not target_language or not target_language.strip():
        raise ValueError("Target language is required.")
    if not api_key:
        raise RuntimeError("No Gemini API key configured on the server (GEMINI_API_KEY env var missing).")

    document_text = extract_pdf_text(input_path, max_chars=100_000)

    client = genai.Client(api_key=api_key)
    prompt = (
        f"Translate the following document text into {target_language}. "
        "Preserve paragraph breaks. Only output the translated text, "
        "nothing else - no notes, no commentary, no markdown.\n\n"
        f"{document_text}"
    )
    response = client.models.generate_content(model="gemini-2.0-flash", contents=prompt)
    translated_text = (response.text or "").strip()

    if not translated_text:
        raise RuntimeError("Translation failed - no text was returned.")

    styles = getSampleStyleSheet()
    doc = SimpleDocTemplate(
        output_path, pagesize=A4,
        leftMargin=0.9 * inch, rightMargin=0.9 * inch,
        topMargin=0.9 * inch, bottomMargin=0.9 * inch,
    )
    story = []
    for para in translated_text.split("\n\n"):
        para = para.strip()
        if not para:
            continue
        safe = escape(para).replace("\n", "<br/>")
        story.append(Paragraph(safe, styles["Normal"]))
        story.append(Spacer(1, 10))

    if not story:
        raise RuntimeError("Nothing to render after translation.")

    doc.build(story)
    return output_path


def pdf_to_markdown(input_path: str, output_path: str) -> str:
    """Convert a PDF's text content into a Markdown file, one section per
    page. This is a straightforward text extraction, not a full layout
    reconstruction - tables/images are not preserved as Markdown tables
    or embedded images."""
    import pdfplumber

    lines = []
    with pdfplumber.open(input_path) as pdf:
        for i, page in enumerate(pdf.pages, start=1):
            text = (page.extract_text() or "").strip()
            lines.append(f"## Page {i}\n")
            lines.append(text if text else "*[No extractable text on this page]*")
            lines.append("\n")

    markdown = "\n".join(lines).strip() + "\n"
    if not markdown.strip():
        raise ValueError("No extractable text found in this PDF.")

    with open(output_path, "w", encoding="utf-8") as f:
        f.write(markdown)
    return output_path


def redact_pdf(input_path: str, output_path: str, terms: list) -> str:
    """Permanently black out every occurrence of the given search terms.
    Uses PyMuPDF's redaction annotations, which remove the underlying
    text and image content beneath the box - not just draw a black
    rectangle on top of it - so the redacted text cannot be recovered
    by copy-pasting or re-extracting."""
    import fitz

    clean_terms = [t.strip() for t in terms if t and t.strip()]
    if not clean_terms:
        raise ValueError("Please provide at least one word or phrase to redact.")

    doc = fitz.open(input_path)
    if doc.page_count == 0:
        raise ValueError("This PDF has no pages.")

    match_count = 0
    for page in doc:
        for term in clean_terms:
            instances = page.search_for(term)
            for inst in instances:
                page.add_redact_annot(inst, fill=(0, 0, 0))
                match_count += 1
        page.apply_redactions()

    if match_count == 0:
        doc.close()
        raise ValueError("None of the given terms were found in this PDF.")

    doc.save(output_path)
    doc.close()
    return output_path


def scan_pdf(input_path: str, output_path: str, language: str = "eng", dpi: int = 300) -> str:
    """OCR a scanned/image-only PDF and add an invisible, searchable text
    layer on top of the original page images - the pages still look
    identical, but the text can now be selected, copy-pasted, and
    searched. Requires the Tesseract OCR engine to be installed on the
    server (apt package tesseract-ocr)."""
    import io
    import fitz
    from PIL import Image
    from pypdf import PdfReader, PdfWriter
    from reportlab.pdfgen import canvas

    try:
        import pytesseract
        from pytesseract import Output
    except ImportError:
        raise RuntimeError("OCR support (pytesseract) is not installed on this server.")

    doc = fitz.open(input_path)
    if doc.page_count == 0:
        raise ValueError("This PDF has no pages.")

    reader = PdfReader(input_path)
    writer = PdfWriter()

    for i, fitz_page in enumerate(doc):
        pix = fitz_page.get_pixmap(dpi=dpi)
        pil_img = Image.open(io.BytesIO(pix.tobytes("png")))

        try:
            ocr_data = pytesseract.image_to_data(pil_img, lang=language, output_type=Output.DICT)
        except pytesseract.TesseractNotFoundError:
            raise RuntimeError("OCR engine (Tesseract) is not installed on this server.")

        pdf_page = reader.pages[i]
        page_width = float(pdf_page.mediabox.width)
        page_height = float(pdf_page.mediabox.height)
        scale_x = page_width / pix.width
        scale_y = page_height / pix.height

        buf = io.BytesIO()
        c = canvas.Canvas(buf, pagesize=(page_width, page_height))
        n_boxes = len(ocr_data["text"])
        for j in range(n_boxes):
            word = ocr_data["text"][j].strip()
            if not word:
                continue
            x, y, w, h = (ocr_data["left"][j], ocr_data["top"][j],
                          ocr_data["width"][j], ocr_data["height"][j])
            pdf_x = x * scale_x
            pdf_y = page_height - (y + h) * scale_y  # flip y-axis (image top-down -> PDF bottom-up)
            font_size = max(4, h * scale_y)

            text_obj = c.beginText(pdf_x, pdf_y)
            text_obj.setFont("Helvetica", font_size)
            text_obj.setTextRenderMode(3)  # invisible - present for search/copy, not drawn
            text_obj.textOut(word)
            c.drawText(text_obj)

        c.save()
        buf.seek(0)

        overlay_reader = PdfReader(buf)
        pdf_page.merge_page(overlay_reader.pages[0])
        writer.add_page(pdf_page)

    doc.close()
    with open(output_path, "wb") as f:
        writer.write(f)
    return output_path