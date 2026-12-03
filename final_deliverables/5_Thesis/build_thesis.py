"""Builds Major_Project_Final_Thesis.docx from the Markdown sources in ./source.

    python build_thesis.py            # docx only
    python build_thesis.py --pdf      # also update fields in Word and export the PDF (Windows)

Pipeline: Markdown (+ LaTeX maths) -> preprocessing (citations, assets, placeholders, references)
-> pandoc (native Word equations) -> python-docx/lxml post-processing (styles, sections, page
numbers, numbered equations, captions, tables, contents fields) -> Word (field update, PDF).
"""
import copy
import json
import re
import subprocess
import sys
from pathlib import Path

import pypandoc
from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Pt, Inches, RGBColor, Emu

HERE = Path(__file__).resolve().parent
SRC = HERE / "source"
ASSETS = HERE.parent / "assets"
PAPER_FIGS = HERE.parent.parent / "research_publications" / "paper_1" / "figures"
BUILD = HERE / "build"
OUT = HERE / "Major_Project_Final_Thesis.docx"
FONT = "Times New Roman"
TEXT_WIDTH_IN = 8.27 - 1.5 - 1.0  # A4, left 1.5", right 1.0"

M = "http://schemas.openxmlformats.org/officeDocument/2006/math"


# --------------------------------------------------------------------------------------------
# 1. Preprocess Markdown
# --------------------------------------------------------------------------------------------
def preprocess():
    refs = json.loads((SRC / "references.json").read_text(encoding="utf8"))
    text = "\n\n".join(p.read_text(encoding="utf8") for p in sorted(SRC.glob("[0-9][0-9]_*.md")))
    order = []

    def cite(m):
        keys = [k.strip().lstrip("@") for k in m.group(1).split(";")]
        nums = []
        for k in keys:
            if k not in refs:
                raise SystemExit(f"unknown citation key: {k}")
            if k not in order:
                order.append(k)
            nums.append(order.index(k) + 1)
        return ", ".join(f"[{n}]" for n in nums)

    # Citations are processed in document order, so numbering follows first citation (IEEE).
    text = re.sub(r"\[(@[^\]]+)\]", cite, text)
    unused = [k for k in refs if k not in order]
    text = text.replace("ASSET:", (ASSETS.as_posix() + "/")).replace("PAPER:", (PAPER_FIGS.as_posix() + "/"))
    text = re.sub(r"\{\{([^}]+)\}\}", lambda m: f"[{m.group(1)}]{{custom-style=\"Placeholder\"}}", text)

    bib = ["", "# References", ""]
    for i, k in enumerate(order, 1):
        entry = refs[k].replace("*", "\\*").replace("_", "\\_")
        bib.append(f"::: {{custom-style=\"Reference\"}}\n[{i}]\t{entry}\n:::\n")
    # The bibliography precedes the appendices.
    marker = "<!-- BIBLIOGRAPHY -->"
    text = text.replace(marker, "\n".join(bib)) if marker in text else text + "\n".join(bib)
    BUILD.mkdir(exist_ok=True)
    (BUILD / "thesis.md").write_text(text, encoding="utf8")
    return len(order), unused


# --------------------------------------------------------------------------------------------
# 2. Pandoc
# --------------------------------------------------------------------------------------------
def run_pandoc():
    pypandoc.convert_file(
        str(BUILD / "thesis.md"), "docx", format="markdown+tex_math_dollars+pipe_tables+fenced_divs+bracketed_spans",
        outputfile=str(BUILD / "raw.docx"),
        extra_args=["--resource-path", str(SRC), "--wrap=none"],
    )


# --------------------------------------------------------------------------------------------
# 3. Post-process
# --------------------------------------------------------------------------------------------
def set_font(style, size=None, bold=None, italic=None, color=None, font=FONT):
    f = style.font
    f.name = font
    rpr = style.element.get_or_add_rPr()
    rfonts = rpr.find(qn("w:rFonts"))
    if rfonts is None:
        rfonts = OxmlElement("w:rFonts")
        rpr.insert(0, rfonts)
    for a in list(rfonts.attrib):
        del rfonts.attrib[a]
    for a in ("w:ascii", "w:hAnsi", "w:cs", "w:eastAsia"):
        rfonts.set(qn(a), font)
    if size:
        f.size = Pt(size)
    if bold is not None:
        f.bold = bold
    if italic is not None:
        f.italic = italic
    if color:
        f.color.rgb = RGBColor.from_string(color)


def para_fmt(style, align=None, before=None, after=None, line=None, indent_first=None, keep_next=None,
             page_break=None, left=None):
    pf = style.paragraph_format
    if align is not None:
        pf.alignment = align
    if before is not None:
        pf.space_before = Pt(before)
    if after is not None:
        pf.space_after = Pt(after)
    if line is not None:
        pf.line_spacing = line
    if indent_first is not None:
        pf.first_line_indent = Inches(indent_first)
    if left is not None:
        pf.left_indent = Inches(left)
    if keep_next is not None:
        pf.keep_with_next = keep_next
    if page_break is not None:
        pf.page_break_before = page_break


def get_style(doc, name, base="Normal", kind=1):
    try:
        return doc.styles[name]
    except KeyError:
        st = doc.styles.add_style(name, kind)
        st.base_style = doc.styles[base]
        return st


def setup_styles(doc):
    J, C, L = WD_ALIGN_PARAGRAPH.JUSTIFY, WD_ALIGN_PARAGRAPH.CENTER, WD_ALIGN_PARAGRAPH.LEFT
    for name in ("Normal", "Body Text", "First Paragraph", "Compact"):
        st = get_style(doc, name)
        set_font(st, 12)
        para_fmt(st, align=J, before=0, after=8, line=1.5)
    para_fmt(doc.styles["Compact"], after=2, line=1.15, align=L)
    for name, size, before, after in (("Heading 1", 20, 0, 30), ("Heading 2", 14, 18, 8), ("Heading 3", 12, 12, 6)):
        st = get_style(doc, name)
        set_font(st, size, bold=True, italic=False, color="000000")
        para_fmt(st, align=L, before=before, after=after, line=1.15, keep_next=True)
    para_fmt(doc.styles["Heading 1"], page_break=True, before=60)
    set_font(get_style(doc, "Heading 3"), 12, bold=True, italic=True, color="000000")
    for name in ("Image Caption", "Table Caption", "Algorithm Caption"):
        st = get_style(doc, name)
        set_font(st, 10.5, italic=False)
        para_fmt(st, align=C, before=4, after=12, line=1.15)
    para_fmt(doc.styles["Table Caption"], before=12, after=6, keep_next=True)
    para_fmt(doc.styles["Algorithm Caption"], align=L, before=12, after=4, keep_next=True)
    st = get_style(doc, "Captioned Figure")
    para_fmt(st, align=C, before=10, after=2, keep_next=True)
    st = get_style(doc, "Source Code")
    set_font(st, 8, font="Consolas")
    para_fmt(st, align=L, before=0, after=8, line=1.0, left=0.1)
    st.paragraph_format.keep_together = True
    try:
        vc = doc.styles["Verbatim Char"]
        set_font(vc, 10, font="Consolas")
    except KeyError:
        pass
    st = get_style(doc, "Block Text")
    set_font(st, 12, italic=True)
    para_fmt(st, align=J, before=6, after=10, line=1.4, left=0.4)
    st = get_style(doc, "Reference")
    set_font(st, 10.5)
    para_fmt(st, align=L, before=0, after=6, line=1.15)
    st.paragraph_format.left_indent = Inches(0.45)
    st.paragraph_format.first_line_indent = Inches(-0.45)
    st = get_style(doc, "Front Heading")
    set_font(st, 18, bold=True)
    para_fmt(st, align=C, before=36, after=24, line=1.15)
    # Title page.
    for name, size, bold, italic, before, after in (
        ("Title Institution", 16, True, False, 0, 4), ("Title Department", 13, False, False, 0, 40),
        ("Title Main", 22, True, False, 0, 14), ("Title Sub", 14, False, True, 0, 40),
        ("Title Text", 12, False, False, 4, 4), ("Title Degree", 13, True, False, 0, 20),
        ("Title Names", 12.5, True, False, 2, 16)):
        st = get_style(doc, name)
        set_font(st, size, bold=bold, italic=italic)
        para_fmt(st, align=C, before=before, after=after, line=1.25)
    st = get_style(doc, "Signature Block")
    set_font(st, 12)
    para_fmt(st, align=L, before=24, after=12, line=1.4)
    ph = get_style(doc, "Placeholder", kind=2)
    # Contents styles.
    for i, (ind, b) in enumerate(((0.0, True), (0.3, False), (0.6, False)), 1):
        st = get_style(doc, f"TOC {i}")
        set_font(st, 11.5, bold=b)
        para_fmt(st, align=L, before=6 if i == 1 else 0, after=2, line=1.15, left=ind)


def make_field(paragraph, instr):
    def r(kind):
        run = OxmlElement("w:r")
        fc = OxmlElement("w:fldChar")
        fc.set(qn("w:fldCharType"), kind)
        if kind == "begin":
            fc.set(qn("w:dirty"), "true")
        run.append(fc)
        return run
    paragraph._p.append(r("begin"))
    run = OxmlElement("w:r")
    it = OxmlElement("w:instrText")
    it.set(qn("xml:space"), "preserve")
    it.text = f" {instr} "
    run.append(it)
    paragraph._p.append(run)
    paragraph._p.append(r("separate"))
    run = OxmlElement("w:r")
    t = OxmlElement("w:t")
    t.text = "Right-click and choose Update Field to build this list."
    run.append(t)
    paragraph._p.append(run)
    paragraph._p.append(r("end"))


def clear_runs(p):
    for child in list(p._p):
        if child.tag != qn("w:pPr"):
            p._p.remove(child)


def _no_border_cell(width, children, align):
    tc = OxmlElement("w:tc")
    tcPr = OxmlElement("w:tcPr")
    w = OxmlElement("w:tcW"); w.set(qn("w:w"), str(width)); w.set(qn("w:type"), "dxa"); tcPr.append(w)
    va = OxmlElement("w:vAlign"); va.set(qn("w:val"), "center"); tcPr.append(va)
    tc.append(tcPr)
    p = OxmlElement("w:p")
    pPr = OxmlElement("w:pPr")
    sp = OxmlElement("w:spacing"); sp.set(qn("w:before"), "60"); sp.set(qn("w:after"), "60"); pPr.append(sp)
    jc = OxmlElement("w:jc"); jc.set(qn("w:val"), align); pPr.append(jc)
    p.append(pPr)
    for c in children:
        p.append(c)
    tc.append(p)
    return tc


def numbered_equations(doc):
    """Display maths followed by '(n.m)' becomes a borderless 3-column table: an empty margin cell,
    the centred display equation (kept as m:oMathPara, so fractions stay display-sized), and the
    right-aligned number. Unnumbered display maths stays a centred paragraph."""
    total = int(1440 * TEXT_WIDTH_IN)
    side = 900
    count = 0
    for p in list(doc.paragraphs):
        omp = p._p.find(f"{{{M}}}oMathPara")
        if omp is None:
            continue
        text = "".join(t.text or "" for t in p._p.iter(qn("w:t")))
        m = re.search(r"\((\w+\.\d+)\)\s*$", text)
        nxt = p._p.getnext()
        if m is None and nxt is not None and nxt.tag == qn("w:p") and nxt.find(f"{{{M}}}oMathPara") is None:
            ntext = "".join(t.text or "" for t in nxt.iter(qn("w:t"))).strip()
            m = re.fullmatch(r"\((\w+\.\d+)\)", ntext)
            if m:
                nxt.getparent().remove(nxt)
        # strip any number text runs inside the paragraph
        for r in list(p._p.findall(qn("w:r"))):
            p._p.remove(r)
        if not m:
            pf = p.paragraph_format
            pf.alignment = WD_ALIGN_PARAGRAPH.CENTER
            pf.space_before = Pt(6); pf.space_after = Pt(6); pf.first_line_indent = Inches(0)
            continue
        tbl = OxmlElement("w:tbl")
        tblPr = OxmlElement("w:tblPr")
        tw = OxmlElement("w:tblW"); tw.set(qn("w:w"), str(total)); tw.set(qn("w:type"), "dxa"); tblPr.append(tw)
        lay = OxmlElement("w:tblLayout"); lay.set(qn("w:type"), "fixed"); tblPr.append(lay)
        b = OxmlElement("w:tblBorders")
        for side_name in ("top", "left", "bottom", "right", "insideH", "insideV"):
            e = OxmlElement(f"w:{side_name}"); e.set(qn("w:val"), "nil"); b.append(e)
        tblPr.append(b)
        cm = OxmlElement("w:tblCellMar")
        for side_name in ("left", "right"):
            e = OxmlElement(f"w:{side_name}"); e.set(qn("w:w"), "0"); e.set(qn("w:type"), "dxa"); cm.append(e)
        tblPr.append(cm)
        look = OxmlElement("w:tblCaption"); look.set(qn("w:val"), "equation"); tblPr.append(look)
        tbl.append(tblPr)
        grid = OxmlElement("w:tblGrid")
        for wv in (side, total - 2 * side, side):
            g = OxmlElement("w:gridCol"); g.set(qn("w:w"), str(wv)); grid.append(g)
        tbl.append(grid)
        tr = OxmlElement("w:tr")
        trPr = OxmlElement("w:trPr"); trPr.append(OxmlElement("w:cantSplit")); tr.append(trPr)
        num = OxmlElement("w:r"); t = OxmlElement("w:t"); t.text = f"({m.group(1)})"; num.append(t)
        tr.append(_no_border_cell(side, [], "left"))
        tr.append(_no_border_cell(total - 2 * side, [omp], "center"))
        tr.append(_no_border_cell(side, [num], "right"))
        tbl.append(tr)
        p._p.addprevious(tbl)
        p._p.getparent().remove(p._p)
        count += 1
    return count


def caption_prefixes(doc):
    """Bold 'Figure 2.1:' / 'Table 2.1:' / 'Algorithm 6.1:' prefixes and use a full stop."""
    pat = re.compile(r"^((?:Figure|Table|Algorithm) [A-Z0-9]+\.\d+):\s*")
    for p in doc.paragraphs:
        if p.style.name not in ("Image Caption", "Table Caption", "Algorithm Caption"):
            continue
        runs = p.runs
        if not runs:
            continue
        m = pat.match(runs[0].text)
        if not m:
            continue
        rest = runs[0].text[m.end():]
        runs[0].text = rest
        new = copy.deepcopy(runs[0]._r)
        p._p.insert(p._p.index(runs[0]._r), new)
        for t in new.iter(qn("w:t")):
            t.text = m.group(1) + ". "
            t.set(qn("xml:space"), "preserve")
        rpr = new.find(qn("w:rPr"))
        if rpr is None:
            rpr = OxmlElement("w:rPr")
            new.insert(0, rpr)
        rpr.append(OxmlElement("w:b"))


def style_tables(doc):
    for tbl in doc.tables:
        t = tbl._tbl
        tblPr = t.tblPr
        cap = tblPr.find(qn("w:tblCaption"))
        if cap is not None and cap.get(qn("w:val")) == "equation":
            continue
        for tag in ("w:tblStyle", "w:tblBorders", "w:tblW", "w:tblLayout", "w:jc"):
            for e in tblPr.findall(qn(tag)):
                tblPr.remove(e)
        borders = OxmlElement("w:tblBorders")
        for side, sz in (("top", 12), ("bottom", 12)):
            e = OxmlElement(f"w:{side}")
            e.set(qn("w:val"), "single"); e.set(qn("w:sz"), str(sz)); e.set(qn("w:color"), "000000")
            borders.append(e)
        tblPr.append(borders)
        w = OxmlElement("w:tblW"); w.set(qn("w:w"), "5000"); w.set(qn("w:type"), "pct"); tblPr.append(w)
        jc = OxmlElement("w:jc"); jc.set(qn("w:val"), "center"); tblPr.append(jc)
        rows = t.findall(qn("w:tr"))
        for ri, tr in enumerate(rows):
            trPr = tr.find(qn("w:trPr"))
            if trPr is None:
                trPr = OxmlElement("w:trPr"); tr.insert(0, trPr)
            trPr.append(OxmlElement("w:cantSplit"))
            if ri == 0:
                trPr.append(OxmlElement("w:tblHeader"))
            for tc in tr.findall(qn("w:tc")):
                tcPr = tc.find(qn("w:tcPr"))
                if tcPr is None:
                    tcPr = OxmlElement("w:tcPr"); tc.insert(0, tcPr)
                if ri == 0:
                    b = OxmlElement("w:tcBorders"); e = OxmlElement("w:bottom")
                    e.set(qn("w:val"), "single"); e.set(qn("w:sz"), "6"); e.set(qn("w:color"), "000000")
                    b.append(e); tcPr.append(b)
                    sh = OxmlElement("w:shd"); sh.set(qn("w:val"), "clear"); sh.set(qn("w:fill"), "EDEFF5"); tcPr.append(sh)
                mar = OxmlElement("w:tcMar")
                for side in ("top", "bottom"):
                    e = OxmlElement(f"w:{side}"); e.set(qn("w:w"), "30"); e.set(qn("w:type"), "dxa"); mar.append(e)
                tcPr.append(mar)
                for p in tc.findall(qn("w:p")):
                    pPr = p.find(qn("w:pPr"))
                    if pPr is None:
                        pPr = OxmlElement("w:pPr"); p.insert(0, pPr)
                    for e in pPr.findall(qn("w:pStyle")):
                        e.set(qn("w:val"), "Compact")
                    sp = OxmlElement("w:spacing"); sp.set(qn("w:before"), "20"); sp.set(qn("w:after"), "20")
                    sp.set(qn("w:line"), "250"); sp.set(qn("w:lineRule"), "auto"); pPr.append(sp)
                    if ri < len(rows) - 1 and len(rows) <= 22:
                        pPr.append(OxmlElement("w:keepNext"))
                    for r in p.iter(qn("w:r")):
                        rpr = r.find(qn("w:rPr"))
                        if rpr is None:
                            rpr = OxmlElement("w:rPr"); r.insert(0, rpr)
                        sz = OxmlElement("w:sz"); sz.set(qn("w:val"), "19"); rpr.append(sz)
                        if ri == 0:
                            rpr.append(OxmlElement("w:b"))
        size_columns(t)


def size_columns(t):
    """Column widths proportional to content, with a minimum for the longest word."""
    rows = t.findall(qn("w:tr"))
    ncol = max(len(r.findall(qn("w:tc"))) for r in rows)
    lens = [1] * ncol
    minw = [1] * ncol
    for r in rows:
        for j, tc in enumerate(r.findall(qn("w:tc"))):
            txt = "".join(x.text or "" for x in tc.iter(qn("w:t")))
            maths = len(list(tc.iter(f"{{{M}}}t")))
            L = len(txt) + 3 * maths
            lens[j] = max(lens[j], min(L, 90))
            longest = max([len(w) for w in txt.split()] + [0])
            minw[j] = max(minw[j], min(longest, 22) + 2)
    total = 9638 * TEXT_WIDTH_IN / 6.69
    base = [m * 95 for m in minw]
    spare = max(total - sum(base), 0)
    weight = [max(l - m, 1) for l, m in zip(lens, minw)]
    widths = [b + spare * w / sum(weight) for b, w in zip(base, weight)]
    scale = total / sum(widths)
    widths = [int(x * scale) for x in widths]
    grid = t.find(qn("w:tblGrid"))
    if grid is not None:
        for g, w in zip(grid.findall(qn("w:gridCol")), widths):
            g.set(qn("w:w"), str(w))
    for r in rows:
        for j, tc in enumerate(r.findall(qn("w:tc"))):
            tcPr = tc.find(qn("w:tcPr"))
            for e in tcPr.findall(qn("w:tcW")):
                tcPr.remove(e)
            e = OxmlElement("w:tcW"); e.set(qn("w:w"), str(widths[j])); e.set(qn("w:type"), "dxa")
            tcPr.insert(0, e)


def page_setup(sectPr, fmt=None, start=None):
    for tag in ("w:pgSz", "w:pgMar", "w:pgNumType", "w:cols", "w:titlePg"):
        for e in sectPr.findall(qn(tag)):
            sectPr.remove(e)
    sz = OxmlElement("w:pgSz"); sz.set(qn("w:w"), "11906"); sz.set(qn("w:h"), "16838")
    mar = OxmlElement("w:pgMar")
    for k, v in (("top", 1440), ("right", 1440), ("bottom", 1440), ("left", 2160), ("header", 720), ("footer", 720), ("gutter", 0)):
        mar.set(qn(f"w:{k}"), str(v))
    sectPr.append(sz); sectPr.append(mar)
    if fmt:
        pn = OxmlElement("w:pgNumType"); pn.set(qn("w:fmt"), fmt)
        if start:
            pn.set(qn("w:start"), str(start))
        sectPr.append(pn)


def markers(doc):
    body = doc.element.body
    final = body.find(qn("w:sectPr"))
    sections = []  # (paragraph element, fmt)
    for p in list(doc.paragraphs):
        txt = p.text.strip()
        if not (txt.startswith("[[") and txt.endswith("]]")):
            continue
        key = txt[2:-2]
        clear_runs(p)
        if key == "PAGEBREAK":
            p.add_run().add_break(WD_BREAK.PAGE)
            p.paragraph_format.space_after = Pt(0)
        elif key in ("TOC", "LOF", "LOT", "LOA"):
            instr = {
                "TOC": 'TOC \\o "1-3" \\h \\z \\u',
                "LOF": 'TOC \\h \\z \\t "Image Caption,1"',
                "LOT": 'TOC \\h \\z \\t "Table Caption,1"',
                "LOA": 'TOC \\h \\z \\t "Algorithm Caption,1"',
            }[key]
            make_field(p, instr)
        elif key.startswith("SECTION:"):
            sections.append((p, key.split(":")[1]))
    # Section 1 (title pages): no numbers. Section 2: roman. Section 3: arabic.
    fmts = [None] + [fmt for _, fmt in sections]
    for idx, (p, fmt) in enumerate(sections):
        sp = copy.deepcopy(final)
        for e in sp.findall(qn("w:footerReference")):
            sp.remove(e)
        page_setup(sp, {"roman": "lowerRoman", "arabic": "decimal"}.get(fmts[idx]), 1 if fmts[idx] else None)
        t = OxmlElement("w:type"); t.set(qn("w:val"), "nextPage"); sp.insert(0, t)
        pPr = p._p.get_or_add_pPr()
        pPr.append(sp)
    page_setup(final, "decimal", 1)


def footers(doc):
    for i, section in enumerate(doc.sections):
        f = section.footer
        f.is_linked_to_previous = False
        para = f.paragraphs[0] if f.paragraphs else f.add_paragraph()
        clear_runs(para)
        if i == 0:
            continue
        para.alignment = WD_ALIGN_PARAGRAPH.CENTER
        make_field(para, "PAGE")
        # The page-field placeholder text should be a number, not the help text.
        for t in para._p.iter(qn("w:t")):
            t.text = "1"


def placeholders(doc):
    for r in doc.element.body.iter(qn("w:r")):
        rpr = r.find(qn("w:rPr"))
        if rpr is None:
            continue
        st = rpr.find(qn("w:rStyle"))
        if st is not None and st.get(qn("w:val")) == "Placeholder":
            h = OxmlElement("w:highlight"); h.set(qn("w:val"), "yellow"); rpr.append(h)


def code_blocks(doc):
    for tbl_p in doc.paragraphs:
        if tbl_p.style.name == "Source Code":
            for r in tbl_p.runs:
                r.font.size = Pt(8)
            pPr = tbl_p._p.get_or_add_pPr()
            sh = OxmlElement("w:shd"); sh.set(qn("w:val"), "clear"); sh.set(qn("w:fill"), "F3F3F3")
            pPr.append(sh)


def figures(doc):
    for p in doc.paragraphs:
        if p._p.find(f".//{qn('w:drawing')}") is not None:
            p.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
            p.paragraph_format.keep_with_next = True
            p.paragraph_format.first_line_indent = Inches(0)


def chapter_labels(doc):
    """'3 Literature Review' becomes a 'CHAPTER 3' label line above the title 'Literature Review'
    kept in the heading (so the contents list reads '3 Literature Review')."""
    label_style = get_style(doc, "Chapter Label")
    set_font(label_style, 13, bold=True, color="404040")
    para_fmt(label_style, align=WD_ALIGN_PARAGRAPH.LEFT, before=60, after=6, line=1.0, keep_next=True, page_break=True)
    for p in list(doc.paragraphs):
        if p.style.name != "Heading 1":
            continue
        m = re.match(r"^(\d+)\s+(.*)$", p.text)
        if not m:
            continue
        label = copy.deepcopy(p._p)
        p._p.addprevious(label)
        from docx.text.paragraph import Paragraph
        lp = Paragraph(label, p._parent)
        clear_runs(lp)
        lp.style = label_style
        lp.add_run(f"CHAPTER {m.group(1)}")
        p.paragraph_format.page_break_before = False
        p.paragraph_format.space_before = Pt(0)


def inline_math_cells(doc):
    """Word renders a paragraph that contains only inline maths as centred display maths. A
    zero-width space keeps such paragraphs (mostly table cells) inline and left-aligned."""
    for p in doc.element.body.iter(qn("w:p")):
        kids = [c for c in p if c.tag != qn("w:pPr")]
        if kids and all(c.tag == f"{{{M}}}oMath" for c in kids):
            r = OxmlElement("w:r")
            t = OxmlElement("w:t")
            t.text = "​"
            r.append(t)
            kids[0].addprevious(r)


def postprocess():
    doc = Document(str(BUILD / "raw.docx"))
    inline_math_cells(doc)
    setup_styles(doc)
    chapter_labels(doc)
    caption_prefixes(doc)
    style_tables(doc)
    n_eq = numbered_equations(doc)
    figures(doc)
    code_blocks(doc)
    placeholders(doc)
    markers(doc)
    footers(doc)
    core = doc.core_properties
    core.title = "An Optimized Transparent Zero-Knowledge Proving Framework for Privacy-Preserving Credential Verification on Ethereum"
    core.author = "Project team"
    doc.save(str(OUT))
    return n_eq


def export_pdf():
    ps = HERE.parent / "_build" / "word_finalize.ps1"
    subprocess.run(["powershell", "-ExecutionPolicy", "Bypass", "-File", str(ps), str(OUT), str(OUT.with_suffix(".pdf"))], check=True)


if __name__ == "__main__":
    nref, unused = preprocess()
    run_pandoc()
    n_eq = postprocess()
    print(f"references cited: {nref}; unused: {unused}; numbered equations: {n_eq}")
    if "--pdf" in sys.argv:
        export_pdf()
