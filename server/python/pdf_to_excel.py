#!/usr/bin/env python3
"""PDF -> XLSX table extraction using pdfplumber + openpyxl.

Each detected table becomes its own sheet ("Page N - Table M"). Pages without
tables fall back to a rough word-grid layout. Prints a RESULT <json> summary
as the last line.

Usage: pdf_to_excel.py <input.pdf> <output.xlsx>
"""

import json
import re
import sys


def safe_title(title: str, used: set) -> str:
    cleaned = re.sub(r"[\[\]:*?/\\]", "-", title)[:31] or "Sheet"
    candidate = cleaned
    n = 2
    while candidate in used:
        candidate = f"{cleaned[:27]}-{n}"
        n += 1
    used.add(candidate)
    return candidate


def clean_cell(value) -> object:
    if value is None:
        return ""
    if isinstance(value, str):
        return value.strip()
    return value


def page_to_lines(words):
    """Cluster words into visual lines (same-ish top) sorted left-to-right."""
    ordered = sorted(words, key=lambda w: (w["top"], w["x0"]))
    lines = []
    for w in ordered:
        if lines and abs(w["top"] - lines[-1][0]["top"]) <= 4:
            lines[-1].append(w)
        else:
            lines.append([w])
    return lines


def main() -> int:
    if len(sys.argv) != 3:
        print("usage: pdf_to_excel.py <input> <output>", file=sys.stderr)
        return 2

    input_pdf, output_xlsx = sys.argv[1], sys.argv[2]

    try:
        from pdfplumber import open as open_pdf
        from openpyxl import Workbook
    except ImportError:
        print(
            "pdfplumber/openpyxl not installed. Run: pip install pdfplumber openpyxl",
            file=sys.stderr,
        )
        return 4

    wb = Workbook()
    wb.remove(wb.active)
    used_names = set()
    sheet_count = 0
    table_count = 0
    pages = 0

    try:
        with open_pdf(input_pdf) as pdf:
            pages = len(pdf.pages)
            for pno, page in enumerate(pdf.pages, start=1):
                tables = page.extract_tables()
                if tables:
                    for tno, table in enumerate(tables, start=1):
                        ws = wb.create_sheet(
                            title=safe_title(f"Page {pno} - Table {tno}", used_names)
                        )
                        for row in table:
                            ws.append([clean_cell(c) for c in row])
                        table_count += 1
                        sheet_count += 1
                else:
                    words = page.extract_words()
                    lines = page_to_lines(words)
                    if lines:
                        ws = wb.create_sheet(
                            title=safe_title(f"Page {pno}", used_names)
                        )
                        for line in lines:
                            ws.append([clean_cell(w["text"]) for w in line])
                        sheet_count += 1
    except Exception as exc:
        print(f"Failed to extract tables: {exc}", file=sys.stderr)
        return 5

    if sheet_count == 0:
        print(
            "No tables or readable text found. This PDF may be a scanned image.",
            file=sys.stderr,
        )
        return 6

    wb.save(output_xlsx)
    print(
        f"RESULT {json.dumps({'ok': True, 'pages': pages, 'sheets': sheet_count, 'tables': table_count})}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
