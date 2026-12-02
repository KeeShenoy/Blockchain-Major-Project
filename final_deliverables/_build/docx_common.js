// Shared helpers for the Word deliverables (docx-js 9.x).
// NODE_PATH must point at a node_modules folder containing docx and image-size.
const fs = require("fs");
const path = require("path");
const {
  Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell, WidthType,
  BorderStyle, ShadingType, ImageRun, PageBreak, LevelFormat, TabStopType, ExternalHyperlink,
} = require("docx");
const sizeOf = require("image-size").default || require("image-size");

const FONT = { body: "Times New Roman", head: "Times New Roman", mono: "Consolas" };
const COLOR = { accent: "1F3864", muted: "595959", codeBg: "F2F2F2", noteBg: "EAF1FB", warnBg: "FFF4E5", grid: "A6A6A6", head: "D9E2F3" };

// Inline markup: **bold**, *italic*, `code`.
function runs(text, base = {}) {
  const out = [];
  const re = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(new TextRun({ text: text.slice(last, m.index), ...base }));
    const t = m[0];
    if (t.startsWith("**")) out.push(new TextRun({ text: t.slice(2, -2), bold: true, ...base }));
    else if (t.startsWith("`")) out.push(new TextRun({ text: t.slice(1, -1), font: FONT.mono, size: (base.size || 24) - 2, ...base, ...{ font: FONT.mono } }));
    else out.push(new TextRun({ text: t.slice(1, -1), italics: true, ...base }));
    last = m.index + t.length;
  }
  if (last < text.length) out.push(new TextRun({ text: text.slice(last), ...base }));
  return out;
}

const P = (text, opts = {}) => new Paragraph({
  children: runs(text, opts.run || {}),
  alignment: opts.align || AlignmentType.JUSTIFIED,
  spacing: { after: opts.after ?? 120, line: opts.line || 360, before: opts.before || 0 },
  indent: opts.indent,
  keepNext: opts.keepNext,
  style: opts.style,
});
const H1 = (t, o = {}) => new Paragraph({ text: t, heading: HeadingLevel.HEADING_1, pageBreakBefore: o.newPage ?? false, alignment: o.align });
const H2 = (t) => new Paragraph({ text: t, heading: HeadingLevel.HEADING_2 });
const H3 = (t) => new Paragraph({ text: t, heading: HeadingLevel.HEADING_3 });
const bullet = (t, level = 0) => new Paragraph({ children: runs(t), numbering: { reference: "bullets", level }, spacing: { after: 60, line: 320 }, alignment: AlignmentType.LEFT });
const numbered = (t, ref = "steps", level = 0) => new Paragraph({ children: runs(t), numbering: { reference: ref, level }, spacing: { after: 80, line: 320 }, alignment: AlignmentType.LEFT });
const pageBreak = () => new Paragraph({ children: [new PageBreak()] });

// Shaded monospace block, one paragraph per line, kept together.
function code(lines) {
  const arr = Array.isArray(lines) ? lines : lines.split("\n");
  return arr.map((l, i) => new Paragraph({
    children: [new TextRun({ text: l || " ", font: FONT.mono, size: 19 })],
    shading: { type: ShadingType.CLEAR, fill: COLOR.codeBg, color: "auto" },
    spacing: { before: i === 0 ? 60 : 0, after: i === arr.length - 1 ? 160 : 0, line: 260 },
    indent: { left: 200, right: 200 },
    keepNext: i < arr.length - 1,
    keepLines: true,
    border: {
      ...(i === 0 ? { top: { style: BorderStyle.SINGLE, size: 4, color: "BFBFBF", space: 4 } } : {}),
      ...(i === arr.length - 1 ? { bottom: { style: BorderStyle.SINGLE, size: 4, color: "BFBFBF", space: 4 } } : {}),
      left: { style: BorderStyle.SINGLE, size: 4, color: "BFBFBF", space: 6 },
      right: { style: BorderStyle.SINGLE, size: 4, color: "BFBFBF", space: 6 },
    },
    alignment: AlignmentType.LEFT,
  }));
}

// Single-cell shaded call-out box.
function callout(title, lines, kind = "note", width = 9026) {
  const fill = kind === "warn" ? COLOR.warnBg : COLOR.noteBg;
  const border = { style: BorderStyle.SINGLE, size: 6, color: kind === "warn" ? "E3A008" : "4472C4" };
  const children = [new Paragraph({ children: [new TextRun({ text: title, bold: true })], spacing: { after: 60 } })];
  for (const l of [].concat(lines)) children.push(new Paragraph({ children: runs(l), spacing: { after: 40, line: 300 } }));
  return new Table({
    width: { size: width, type: WidthType.DXA }, columnWidths: [width],
    rows: [new TableRow({ children: [new TableCell({
      width: { size: width, type: WidthType.DXA }, children,
      shading: { type: ShadingType.CLEAR, fill, color: "auto" },
      margins: { top: 100, bottom: 100, left: 160, right: 160 },
      borders: { top: border, bottom: border, left: border, right: border },
    })] })],
  });
}

// Data table: header row shaded, widths in DXA summing to total.
function table(header, rows, widths, opts = {}) {
  const total = widths.reduce((a, b) => a + b, 0);
  const b = { style: BorderStyle.SINGLE, size: 4, color: COLOR.grid };
  const borders = { top: b, bottom: b, left: b, right: b };
  const size = opts.size || 20;
  const cell = (t, i, isHead) => new TableCell({
    width: { size: widths[i], type: WidthType.DXA }, borders,
    shading: isHead ? { type: ShadingType.CLEAR, fill: COLOR.head, color: "auto" } : undefined,
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
    children: String(t).split("\n").map((line) => new Paragraph({
      children: runs(line, { size, bold: isHead || undefined }),
      alignment: (opts.align && opts.align[i]) || AlignmentType.LEFT, spacing: { after: 0, line: 260 },
    })),
  });
  return new Table({
    width: { size: total, type: WidthType.DXA }, columnWidths: widths,
    rows: [
      new TableRow({ tableHeader: true, children: header.map((h, i) => cell(h, i, true)) }),
      ...rows.map((r) => new TableRow({ cantSplit: true, children: r.map((c, i) => cell(c, i, false)) })),
    ],
  });
}

// Image scaled to a width in inches (aspect preserved), centred.
function image(file, widthIn, opts = {}) {
  const buf = fs.readFileSync(file);
  const d = sizeOf(buf);
  let w = widthIn * 96, h = (d.height / d.width) * w;
  if (opts.maxHeightIn && h > opts.maxHeightIn * 96) { h = opts.maxHeightIn * 96; w = (d.width / d.height) * h; }
  return new Paragraph({
    children: [new ImageRun({ type: path.extname(file).slice(1).replace("jpg", "jpeg") === "jpeg" ? "jpg" : "png", data: buf,
      transformation: { width: Math.round(w), height: Math.round(h) },
      altText: { title: opts.alt || path.basename(file), description: opts.alt || path.basename(file), name: path.basename(file) } })],
    alignment: AlignmentType.CENTER, spacing: { before: 120, after: 60 }, keepNext: true,
  });
}
const caption = (t) => new Paragraph({ children: runs(t, { size: 20, italics: false }), alignment: AlignmentType.CENTER, spacing: { after: 200 }, style: "Caption" });
const spacer = (after = 120) => new Paragraph({ children: [], spacing: { after } });

const numberingConfig = (extraRefs = []) => ({
  config: [
    { reference: "bullets", levels: [
      { level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 270 } } } },
      { level: 1, format: LevelFormat.BULLET, text: "–", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 1000, hanging: 270 } } } },
    ] },
    ...["steps", ...extraRefs].map((reference) => ({ reference, levels: [
      { level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 360 } } } },
      { level: 1, format: LevelFormat.LOWER_LETTER, text: "%2)", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 1000, hanging: 300 } } } },
    ] })),
  ],
});

module.exports = { FONT, COLOR, runs, P, H1, H2, H3, bullet, numbered, pageBreak, code, callout, table, image, caption, spacer, numberingConfig };
