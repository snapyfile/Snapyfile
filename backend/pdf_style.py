"""
pdf_style.py - shared by table_detection.py and document_model.py.

Turns a pdfplumber word's raw font/color fields into a clean Span the
docx serializer can apply directly to a run. Kept separate from both
modules to avoid a circular import (table_detection needs it for Cell,
document_model needs it for Line, and document_model already imports
from table_detection).

--- Why per-word, not per-cell/per-line ------------------------------------
Verified on the real invoice: the "₹26,040.00" total amount is set in
TWO different embedded fonts in the source PDF -- the "₹" symbol in
Arial-BoldMT, the digits in TimesNewRomanPS-BoldMT. A single style per
cell or per line would silently pick one and misrepresent the other.
Keeping style at word granularity (a "Span" per word) is what lets that
survive into the docx correctly.
"""

import re
from dataclasses import dataclass

_SUBSET_TAG_RE = re.compile(r"^[A-Z]{6}\+")
_STYLE_SUFFIXES = (
    "-BoldItalic", "-BoldOblique", "-Italic", "-Oblique", "-Bold",
    "PS-BoldMT", "PS-MT", "MT", "PS",
)


@dataclass
class Span:
    text: str
    bold: bool = False
    italic: bool = False
    color: tuple = None   # (r, g, b) 0-255 ints, or None for default/black
    size: float = None
    font_name: str = None


def normalize_color(raw) -> tuple:
    """pdfplumber color tuples come in three shapes depending on the PDF's
    color space: (gray,) 0-1, (r,g,b) 0-1, or (c,m,y,k) 0-1. Normalize all
    of them into an (r,g,b) 0-255 int tuple python-docx can use directly."""
    if not raw:
        return None
    if len(raw) == 1:
        g = round(raw[0] * 255)
        return (g, g, g)
    if len(raw) == 3:
        return tuple(round(c * 255) for c in raw)
    if len(raw) == 4:
        c, m, y, k = raw
        r = round(255 * (1 - c) * (1 - k))
        g = round(255 * (1 - m) * (1 - k))
        b = round(255 * (1 - y) * (1 - k))
        return (r, g, b)
    return None


def clean_font_name(raw: str):
    """Strip a PDF subset tag ("ABCDEF+") and common style suffixes from
    an embedded font's internal name, leaving a reasonable family name to
    hand to Word. Heuristic, not exhaustive -- PDF embedded-font naming
    isn't standardized enough for a fully general solution; verify
    against your own corpus's fonts if output looks off."""
    if not raw:
        return None
    name = _SUBSET_TAG_RE.sub("", raw)
    stripped = True
    while stripped:
        stripped = False
        for suffix in _STYLE_SUFFIXES:
            if name.endswith(suffix) and len(name) > len(suffix):
                name = name[: -len(suffix)]
                stripped = True
                break
    # insert spaces before capitals that follow lowercase letters
    # ("TimesNewRoman" -> "Times New Roman")
    name = re.sub(r"(?<=[a-z])(?=[A-Z])", " ", name)
    return name.strip() or None


def word_to_span(word: dict) -> Span:
    fontname = word.get("fontname") or ""
    lower = fontname.lower()
    return Span(
        text=word["text"],
        bold="bold" in lower,
        italic=("italic" in lower or "oblique" in lower),
        color=normalize_color(word.get("non_stroking_color")),
        size=word.get("size"),
        font_name=clean_font_name(fontname),
    )


def words_to_spans(words: list) -> list:
    """Convert a left-to-right ordered list of words into Spans, merging
    ADJACENT words that share identical style into one Span (with a space
    between them) rather than emitting one Span per word. Two things this
    fixes at once: it restores normal word-spacing when runs are rendered
    (a naive one-run-per-word approach loses the spaces between words --
    verified: it rendered "Bill To" as "BillTo"), and it keeps run count
    sane. Words with genuinely different style (e.g. the invoice's
    currency-symbol-in-a-different-font case) still split into separate
    Spans, since that's a real formatting difference, not spacing."""
    spans = []
    last_sig = None
    for w in words:
        span = word_to_span(w)
        sig = (span.bold, span.italic, span.color, span.size, span.font_name)
        if spans and sig == last_sig:
            spans[-1].text += " " + span.text
        else:
            spans.append(span)
        last_sig = sig

    # a space belongs at every word boundary, not just within a merged
    # span -- without this, two adjacent words that happen to differ in
    # style (verified: "Pcs" plain vs "₹400.00" in a different embedded
    # font) render with no space between them at all
    for s in spans[:-1]:
        s.text += " "
    return spans
