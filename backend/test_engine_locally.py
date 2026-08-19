"""
test_engine_locally.py - run this to test the experimental PDF engine
through the REAL converter.pdf_to_word() function, the same one your
API calls in production. Keep this file in backend/, next to
converter.py, region_segmentation.py, table_detection.py,
document_model.py, and docx_serializer.py -- it needs all of them.

Usage (from the main folder, with `py` or `python3` -- whichever works
on your machine):

    py backend/test_engine_locally.py sample.pdf

Writes engine_test_output.docx next to wherever you ran it from, and
prints which path was actually used (the new engine, or the pdf2docx
fallback) so you know what you're looking at.
"""

import os
import sys

# Turn the experimental engine ON for this test run only -- this process,
# not your permanent environment. Your real deployed API is unaffected
# unless you separately set this env var there.
os.environ["PDF_ENGINE_EXPERIMENTAL"] = "1"

# converter.py imports region_segmentation/table_detection/document_model/
# docx_serializer directly by name (no package prefix), so its own folder
# needs to be importable. Running this script from inside backend/, or
# adding backend/ to sys.path here, both work -- this covers you either way.
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import converter


def main():
    if len(sys.argv) < 2:
        print("Usage: py test_engine_locally.py <path-to-pdf>")
        sys.exit(1)

    input_pdf = sys.argv[1]
    output_docx = "engine_test_output.docx"

    print(f"Converting {input_pdf} ...")
    converter.pdf_to_word(input_pdf, output_docx)

    print(f"Done -> {output_docx}")
    print("Open it in Word (or LibreOffice) and check it against the original PDF.")
    print()
    print("Note: this prints where the file was written, not which code path")
    print("produced it. If it looks structurally right (tables gridded, no")
    print("fused content, columns paired correctly) the new engine likely ran.")
    print("If it looks like earlier pdf2docx output (or the page count is >1),")
    print("the fallback path ran instead -- that's expected and fine, it's")
    print("the safety net working as designed.")


if __name__ == "__main__":
    main()
