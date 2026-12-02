"""Builds the research paper as two editable Word documents from manuscript.tex.

    python research_publications/scripts/build_paper_docx.py <output-dir>

1. tex2html.js (PANDOC_MODE=1) turns the LaTeX source into semantic HTML with TeX maths.
2. pandoc converts that HTML to .docx; maths become native, editable Word equations.
3. python-docx applies the layout:
     Research_Paper_Two_Column.docx    IEEE-style two-column journal layout (US Letter)
     Research_Paper_Single_Column.docx clean single-column academic layout
4. Microsoft Word (COM) exports a PDF of each, when Word is available.

manuscript.tex remains the source of truth; regenerate the Word files after editing it.
"""
import copy
import os
import re
import subprocess
import sys

import pypandoc
from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
PAPER = os.path.join(ROOT, "paper_1")
OUT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(PAPER, "word"))
BUILD = os.path.join(PAPER, "build")
os.makedirs(OUT, exist_ok=True)
os.makedirs(BUILD, exist_ok=True)

FONT = "Times New Roman"
W = qn


# ------------------------------------------------------------------------------------------------
# 1-2. LaTeX -> HTML -> raw docx
# ------------------------------------------------------------------------------------------------
def build_raw():
    html = os.path.join(BUILD, "paper_pandoc.html")
    env = dict(os.environ, PANDOC_MODE="1")
    subprocess.run(["node", os.path.join(HERE, "tex2html.js"), os.path.join(PAPER, "manuscript.tex"), html],
                   check=True, env=env)
    raw = os.path.join(BUILD, "paper_raw.docx")
    pypandoc.convert_file(html, "docx", outputfile=raw,
                          extra_args=["--resource-path", PAPER, "--from", "html+tex_math_dollars"])
    return raw


# ------------------------------------------------------------------------------------------------
# Helpers
# ------------------------------------------------------------------------------------------------
def set_font(style_or_run_font, size=None, bold=None, italic=None, color=None):
    f = style_or_run_font
    f.name = FONT
    if size is not None:
        f.size = Pt(size)
    if bold is not None:
        f.bold = bold
    if italic is not None:
        f.italic = italic
    if color is not None:
        f.color.rgb = color


def east_asia(style):
    rpr = style.element.get_or_add_rPr()
    fonts = rpr.find(W("w:rFonts"))
    if fonts is None:
        fonts = OxmlElement("w:rFonts")
        rpr.insert(0, fonts)
    # Theme font attributes override explicit fonts, so drop them.
    for a in ("w:asciiTheme", "w:hAnsiTheme", "w:cstheme", "w:eastAsiaTheme"):
        if fonts.get(W(a)) is not None:
            del fonts.attrib[W(a)]
    for a in ("w:ascii", "w:hAnsi", "w:cs", "w:eastAsia"):
        fonts.set(W(a), FONT)


def size_columns(tbl, total_in):
    """Column widths proportional to content length (capped), summing to total_in inches."""
    ncols = len(tbl.columns)
    lengths = [4] * ncols   # longest cell text (chars): the column's appetite
    tokens = [3] * ncols    # longest unbreakable token (chars): the column's minimum
    for row in tbl.rows:
        for j, cell in enumerate(row.cells[:ncols]):
            txt = cell.text.strip()
            lengths[j] = max(lengths[j], min(len(txt), 60))
            for tok in txt.split():
                tokens[j] = max(tokens[j], min(len(tok), 24))
    total_tw = total_in * 1440
    char_tw = 1440 * 0.062  # about one 8-pt Times character, plus cell padding below
    mins = [tokens[j] * char_tw + 160 for j in range(ncols)]
    if sum(mins) > total_tw:
        widths = [m * total_tw / sum(mins) for m in mins]
    else:
        spare = total_tw - sum(mins)
        extra = [max(lengths[j] - tokens[j], 0) for j in range(ncols)]
        e = sum(extra) or 1
        widths = [mins[j] + spare * extra[j] / e for j in range(ncols)]
    widths = [int(w) for w in widths]
    grid = tbl._tbl.find(W("w:tblGrid"))
    if grid is not None:
        for j, gc in enumerate(grid.findall(W("w:gridCol"))):
            if j < ncols:
                gc.set(W("w:w"), str(widths[j]))
    for row in tbl.rows:
        for j, cell in enumerate(row.cells[:ncols]):
            tcPr = cell._tc.get_or_add_tcPr()
            for old in tcPr.findall(W("w:tcW")):
                tcPr.remove(old)
            w = OxmlElement("w:tcW")
            w.set(W("w:w"), str(widths[j]))
            w.set(W("w:type"), "dxa")
            tcPr.insert(0, w)
    tblPr = tbl._tbl.tblPr
    for old in tblPr.findall(W("w:tblW")) + tblPr.findall(W("w:tblLayout")):
        tblPr.remove(old)
    tw = OxmlElement("w:tblW")
    tw.set(W("w:w"), str(sum(widths)))
    tw.set(W("w:type"), "dxa")
    tblPr.append(tw)
    lay = OxmlElement("w:tblLayout")
    lay.set(W("w:type"), "fixed")
    tblPr.append(lay)


def para_format(p_fmt, before=0, after=0, line=1.0, indent=None, align=None, keep_next=None):
    p_fmt.space_before = Pt(before)
    p_fmt.space_after = Pt(after)
    p_fmt.line_spacing = line
    if indent is not None:
        p_fmt.first_line_indent = Inches(indent)
    if align is not None:
        p_fmt.alignment = align
    if keep_next is not None:
        p_fmt.keep_with_next = keep_next


def text_of(p):
    return "".join(t.text or "" for t in p._p.iter(W("w:t")))


def has_math(p):
    return p._p.find(".//" + qn("m:oMath")) is not None or p._p.find(".//" + qn("m:oMathPara")) is not None


def has_drawing(p):
    return p._p.find(".//" + W("w:drawing")) is not None


def make_sectpr(template, cols, space_in=0.25):
    s = copy.deepcopy(template)
    for child in list(s):
        if child.tag in (W("w:type"), W("w:cols")):
            s.remove(child)
    t = OxmlElement("w:type")
    t.set(W("w:val"), "continuous")
    s.insert(0, t)
    c = OxmlElement("w:cols")
    c.set(W("w:num"), str(cols))
    c.set(W("w:space"), str(int(space_in * 1440)))
    # w:cols must come after pgMar/pgSz etc.; append before docGrid if present.
    grid = s.find(W("w:docGrid"))
    if grid is not None:
        grid.addprevious(c)
    else:
        s.append(c)
    return s


def end_section_here(paragraph, sectpr):
    ppr = paragraph._p.get_or_add_pPr()
    old = ppr.find(W("w:sectPr"))
    if old is not None:
        ppr.remove(old)
    ppr.append(sectpr)


def clear_runs(paragraph):
    for r in list(paragraph._p):
        if r.tag != W("w:pPr"):
            paragraph._p.remove(r)


def table_borders(tbl):
    tblPr = tbl._tbl.tblPr
    borders = OxmlElement("w:tblBorders")
    for edge, sz in (("top", 12), ("bottom", 12), ("left", 0), ("right", 0), ("insideH", 0), ("insideV", 0)):
        e = OxmlElement(f"w:{edge}")
        if sz:
            e.set(W("w:val"), "single")
            e.set(W("w:sz"), str(sz))
            e.set(W("w:color"), "000000")
        else:
            e.set(W("w:val"), "nil")
        borders.append(e)
    old = tblPr.find(W("w:tblBorders"))
    if old is not None:
        tblPr.remove(old)
    tblPr.append(borders)
    # Header row: thin rule below.
    if tbl.rows:
        for cell in tbl.rows[0].cells:
            tcPr = cell._tc.get_or_add_tcPr()
            b = OxmlElement("w:tcBorders")
            bot = OxmlElement("w:bottom")
            bot.set(W("w:val"), "single")
            bot.set(W("w:sz"), "6")
            bot.set(W("w:color"), "000000")
            b.append(bot)
            tcPr.append(b)


def autofit(tbl):
    tblPr = tbl._tbl.tblPr
    for old in tblPr.findall(W("w:tblW")):
        tblPr.remove(old)
    w = OxmlElement("w:tblW")
    w.set(W("w:w"), "0")
    w.set(W("w:type"), "auto")
    tblPr.append(w)
    lay = OxmlElement("w:tblLayout")
    lay.set(W("w:type"), "autofit")
    tblPr.append(lay)


def add_page_number_footer(section, size):
    footer = section.footer
    p = footer.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run()
    for kind, text in (("begin", None), (None, "PAGE"), ("end", None)):
        if kind:
            fc = OxmlElement("w:fldChar")
            fc.set(W("w:fldCharType"), kind)
            run._r.append(fc)
        else:
            it = OxmlElement("w:instrText")
            it.set(qn("xml:space"), "preserve")
            it.text = text
            run._r.append(it)
    run.font.size = Pt(size)
    run.font.name = FONT


# ------------------------------------------------------------------------------------------------
# 3. Layout
# ------------------------------------------------------------------------------------------------
def layout(raw, out, two_col):
    doc = Document(raw)
    body = 10 if two_col else 11
    small = 8 if two_col else 9

    st = doc.styles
    for name in ("Normal", "Body Text", "First Paragraph", "Compact"):
        if name in [s.name for s in st]:
            s = st[name]
            set_font(s.font, body)
            east_asia(s)
            para_format(s.paragraph_format, after=0 if two_col else 4, line=1.0 if two_col else 1.15,
                        indent=0.14 if name in ("Body Text",) else 0,
                        align=WD_ALIGN_PARAGRAPH.JUSTIFY)
    for name, (size, bold, italic, align, before, after) in {
        "Heading 1": (24 if two_col else 20, False, False, WD_ALIGN_PARAGRAPH.CENTER, 0, 6),
        "Heading 2": (body, False, False, WD_ALIGN_PARAGRAPH.CENTER, 10, 4),
        "Heading 3": (body, False, True, WD_ALIGN_PARAGRAPH.LEFT, 6, 3),
    }.items():
        if name in [s.name for s in st]:
            s = st[name]
            set_font(s.font, size, bold, italic, RGBColor(0, 0, 0))
            east_asia(s)
            para_format(s.paragraph_format, before, after, 1.0, 0, align, keep_next=True)
            if name == "Heading 2":
                s.font.small_caps = True
    if "Verbatim Char" in [s.name for s in st]:
        st["Verbatim Char"].font.name = "Courier New"
        st["Verbatim Char"].font.size = Pt(body - 1)

    # Page geometry: US Letter.
    sec = doc.sections[0]
    sec.page_width, sec.page_height = Inches(8.5), Inches(11)
    if two_col:
        sec.top_margin, sec.bottom_margin = Inches(0.75), Inches(1.0)
        sec.left_margin = sec.right_margin = Inches(0.625)
    else:
        sec.top_margin = sec.bottom_margin = Inches(1.0)
        sec.left_margin = sec.right_margin = Inches(1.0)
    add_page_number_footer(sec, small)
    sectpr_template = copy.deepcopy(sec._sectPr)

    # Which tables sit inside a full-width (WIDE) region?
    wide_tables = []  # one flag per body table, in document order
    flag = False
    for child in doc.element.body:
        if child.tag == W("w:p"):
            txt = "".join(t.text or "" for t in child.iter(W("w:t"))).strip()
            if txt == "[[WIDE-START]]":
                flag = True
            elif txt == "[[WIDE-END]]":
                flag = False
        elif child.tag == W("w:tbl"):
            wide_tables.append(flag)

    paras = doc.paragraphs
    in_wide = False
    in_refs = False
    first_section_seen = False
    title_done = False
    for i, p in enumerate(paras):
        t = text_of(p).strip()
        sname = p.style.name if p.style is not None else ""

        if sname == "Heading 1" and not title_done:
            title_done = True
            continue
        if sname == "Heading 2":
            in_refs = t.upper().startswith("REFERENCES")
            if not first_section_seen and two_col:
                # End the single-column title block just before Section I.
                first_section_seen = True
                prev = paras[i - 1]
                end_section_here(prev, make_sectpr(sectpr_template, 1))
            first_section_seen = True
            continue
        if t == "[[WIDE-START]]":
            clear_runs(p)
            if two_col:
                end_section_here(p, make_sectpr(sectpr_template, 2))
            in_wide = True
            para_format(p.paragraph_format, 0, 0, 1.0)
            continue
        if t == "[[WIDE-END]]":
            clear_runs(p)
            if two_col:
                end_section_here(p, make_sectpr(sectpr_template, 1))
            in_wide = False
            para_format(p.paragraph_format, 0, 0, 1.0)
            continue

        if not first_section_seen:
            # Title block: authors, thanks, abstract, index terms.
            if t.startswith("Manuscript prepared"):
                for r in p.runs:
                    set_font(r.font, small - 0.5)
                p.alignment = WD_ALIGN_PARAGRAPH.CENTER
                para_format(p.paragraph_format, 0, 10, 1.0, 0)
            elif t.startswith("Abstract") or t.startswith("Index Terms"):
                for r in p.runs:
                    set_font(r.font, body - 1, bold=True)
                para_format(p.paragraph_format, 0, 6, 1.0, 0, WD_ALIGN_PARAGRAPH.JUSTIFY)
            elif t:
                for r in p.runs:
                    set_font(r.font, body + 1)
                p.alignment = WD_ALIGN_PARAGRAPH.CENTER
                para_format(p.paragraph_format, 0, 4, 1.0, 0)
            continue

        if re.match(r"^(Fig\. \d+\.|TABLE [IVXLC]+$)", t) or (sname == "Body Text" and i > 0 and text_of(paras[i - 1]).strip().startswith("TABLE ") and re.match(r"^TABLE [IVXLC]+$", text_of(paras[i - 1]).strip())):
            is_table_label = bool(re.match(r"^TABLE [IVXLC]+$", t))
            for r in p.runs:
                set_font(r.font, small)
                if is_table_label:
                    r.font.small_caps = True
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER if (is_table_label or t[:3] != "Fig") else WD_ALIGN_PARAGRAPH.JUSTIFY
            para_format(p.paragraph_format, 2 if t.startswith("Fig") else 6, 2 if not t.startswith("Fig") else 8, 1.0, 0)
            if is_table_label:
                p.paragraph_format.keep_with_next = True
            if not t.startswith("Fig"):
                p.paragraph_format.keep_with_next = True
            continue
        if has_drawing(p):
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            para_format(p.paragraph_format, 6, 2, 1.0, 0, keep_next=True)
            for d in p._p.iter(qn("wp:extent")):
                cx, cy = int(d.get("cx")), int(d.get("cy"))
                if two_col:
                    width = Inches(7.0) if in_wide else Inches(3.45)
                else:
                    width = Inches(6.3) if in_wide else Inches(4.2)
                ratio = cy / cx
                d.set("cx", str(int(width)))
                d.set("cy", str(int(width * ratio)))
                ext = p._p.find(".//" + qn("a:ext"))
                for a_ext in p._p.iter(qn("a:ext")):
                    a_ext.set("cx", str(int(width)))
                    a_ext.set("cy", str(int(width * ratio)))
            continue
        if has_math(p) and not t.strip(" ."):
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            para_format(p.paragraph_format, 3, 3, 1.0, 0)
            continue
        if in_refs:
            for r in p.runs:
                set_font(r.font, small)
            para_format(p.paragraph_format, 0, 1.5, 1.0, 0, WD_ALIGN_PARAGRAPH.LEFT)
            p.paragraph_format.left_indent = Inches(0.25)
            p.paragraph_format.first_line_indent = Inches(-0.25)
            continue

    # Tables: booktabs-like rules, small type, centred.
    for ti, tbl in enumerate(doc.tables):
        table_borders(tbl)
        wide = wide_tables[ti] if ti < len(wide_tables) else False
        if two_col:
            size_columns(tbl, 7.0 if wide else 3.4)
        else:
            size_columns(tbl, 6.5 if wide else 6.0)
        tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
        for row in tbl.rows:
            for cell in row.cells:
                for p in cell.paragraphs:
                    para_format(p.paragraph_format, 0, 0, 1.0, 0)
                    p.paragraph_format.alignment = None
                    for r in p.runs:
                        set_font(r.font, small - (0.5 if two_col else 0))

    # Final section (the body) is two-column in the IEEE layout.
    if two_col:
        final = doc.sections[-1]._sectPr
        for child in list(final):
            if child.tag == W("w:cols"):
                final.remove(child)
        c = OxmlElement("w:cols")
        c.set(W("w:num"), "2")
        c.set(W("w:space"), str(int(0.25 * 1440)))
        grid = final.find(W("w:docGrid"))
        (grid.addprevious(c) if grid is not None else final.append(c))
        t = final.find(W("w:type"))
        if t is None:
            t = OxmlElement("w:type")
            final.insert(0, t)
        t.set(W("w:val"), "continuous")

    doc.core_properties.title = "Zero-Knowledge Membership Proofs from a Transparent STARK for Ethereum-Anchored Credentials"
    doc.core_properties.author = "Author One; Author Two; Author Three; Faculty Guide"
    doc.save(out)
    return out


def export_pdf(docx_path):
    try:
        import win32com.client  # noqa: F401
    except ImportError:
        pass
    ps = (
        "$w = New-Object -ComObject Word.Application; $w.Visible = $false; "
        f"$d = $w.Documents.Open('{docx_path}'); $d.Fields.Update() | Out-Null; "
        f"$d.ExportAsFixedFormat('{docx_path[:-5]}.pdf', 17); $d.Close(0); $w.Quit()"
    )
    subprocess.run(["powershell", "-NoProfile", "-Command", ps], check=True)


if __name__ == "__main__":
    raw = build_raw()
    two = layout(raw, os.path.join(OUT, "Research_Paper_Two_Column.docx"), True)
    one = layout(raw, os.path.join(OUT, "Research_Paper_Single_Column.docx"), False)
    for f in (two, one):
        print("wrote", f)
        if os.name == "nt" and "--no-pdf" not in sys.argv:
            export_pdf(f)
            print("exported", f[:-5] + ".pdf")
