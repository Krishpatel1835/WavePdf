#!/usr/bin/env python3
"""PDF -> DOCX using pdf2docx. Prints a RESULT <json> summary as the last line.

Usage: pdf_to_docx.py <input.pdf> <output.docx>
"""

import json
import sys


def detect_meta(input_pdf: str) -> dict:
    """Check encryption and rough 'scannedness' with PyMuPDF (pdf2docx dep)."""
    try:
        import pymupdf as fitz  # PyMuPDF (new import name)

        doc = fitz.open(input_pdf)
        try:
            pages = doc.page_count
        except AttributeError:
            pages = doc.pageCount
        if doc.needs_pass:
            return {"encrypted": True, "pages": pages, "scanned": False}
        text = "".join(page.get_text() or "" for page in doc)
        stripped = "".join(text.split())
        scanned = len(stripped) < 40 and pages > 0
        return {"encrypted": False, "pages": pages, "scanned": scanned}
    except Exception:
        return {"encrypted": False, "pages": 0, "scanned": False}


def main() -> int:
    if len(sys.argv) != 3:
        print("usage: pdf_to_docx.py <input> <output>", file=sys.stderr)
        return 2

    input_pdf, output_docx = sys.argv[1], sys.argv[2]
    meta = detect_meta(input_pdf)

    if meta.get("encrypted"):
        print("This PDF is password-protected. Please unlock it first.", file=sys.stderr)
        return 3

    try:
        from pdf2docx import Converter

        cv = Converter(input_pdf)
        cv.convert(output_docx)
        cv.close()
    except ImportError:
        print(
            "pdf2docx is not installed. Run: pip install pdf2docx", file=sys.stderr
        )
        return 4
    except Exception as exc:
        print(f"Conversion failed: {exc}", file=sys.stderr)
        return 5

    summary = {**meta, "ok": True}
    print(f"RESULT {json.dumps(summary)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
