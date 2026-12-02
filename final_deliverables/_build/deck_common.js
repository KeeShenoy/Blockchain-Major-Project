// Shared theme, layouts and slide helpers for both decks (pptxgenjs 3.12, LAYOUT_WIDE 13.333 x 7.5).
const fs = require("fs");
const path = require("path");
const pptxgen = require("pptxgenjs");
const sizeOf = require("image-size").default || require("image-size");
const SKILL = "C:/Users/user/AppData/Local/Claude-Data/claude_pzs8sxrjxfjjc/local-agent-mode-sessions/skills-plugin/d8ac60a8-ffe2-4c8e-b55b-6e5a9825aa2d/66b95357-2f41-44ac-a32b-cf160bb99826/skills/pptx";
const { applyTheme } = require(path.join(SKILL, "scripts", "apply_theme.js"));

const ROOT = path.resolve(__dirname, "..");
const REPO = path.resolve(ROOT, "..");
const asset = (...p) => path.join(ROOT, "assets", ...p);
const paperFig = (f) => path.join(REPO, "research_publications", "paper_1", "figures", f);

// Palette: deep indigo ink with an indigo accent (the demo UI's colour), teal for "good",
// amber for caution. Indigo dominates; teal and amber are used sparingly.
const THEME = {
  name: "ZK Credential",
  headFontFace: "Calibri",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "1B1E3C", lt1: "FFFFFF", dk2: "23265A", lt2: "F2F3F9",
    accent1: "4F46E5", accent2: "0E9384", accent3: "D98E04", accent4: "2B6CB0", accent5: "C2415D", accent6: "6B7280",
    hlink: "4F46E5", folHlink: "6D28D9",
  },
};
const HEX = { ink: "1B1E3C", ink2: "23265A", muted: "5B6075", line: "D5D8E5", soft: "F2F3F9", indigo: "4F46E5", indigoSoft: "E8E7FC", teal: "0E9384", tealSoft: "E1F4F1", amber: "D98E04", amberSoft: "FCF1DC", rose: "C2415D", white: "FFFFFF" };
const W = 13.333, H = 7.5, MX = 0.6;

function newDeck(title, footer) {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";
  pres.title = title;
  pres.author = "Project team";
  pres.company = "Dept. of CCE, NMAMIT Nitte";
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  const C = pres.SchemeColor;

  pres.defineSlideMaster({
    title: "TITLE_DARK", background: { color: HEX.ink },
    objects: [
      { rect: { x: 0, y: H - 0.12, w: W, h: 0.12, fill: { color: C.accent1 } } },
      { placeholder: { options: { name: "title", type: "title", x: MX, y: 2.0, w: W - 2 * MX, h: 1.9, fontSize: 38, bold: true, color: C.background1, valign: "bottom", align: "left", fontFace: THEME.headFontFace }, text: "" } },
      { placeholder: { options: { name: "body", type: "body", x: MX, y: 4.05, w: W - 2 * MX, h: 1.0, fontSize: 18, color: "C9CBEA", valign: "top", align: "left" }, text: "" } },
    ],
  });
  pres.defineSlideMaster({
    title: "SECTION_DARK", background: { color: HEX.ink2 },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: MX, y: 2.7, w: W - 2 * MX, h: 1.2, fontSize: 34, bold: true, color: C.background1, valign: "middle" }, text: "" } },
      { placeholder: { options: { name: "body", type: "body", x: MX, y: 3.9, w: W - 2 * MX, h: 0.9, fontSize: 18, color: "C9CBEA", valign: "top" }, text: "" } },
    ],
    slideNumber: { x: W - 1.0, y: H - 0.45, w: 0.6, h: 0.3, fontSize: 10, color: "A9ACD3", align: "right" },
  });
  pres.defineSlideMaster({
    title: "CONTENT", background: { color: HEX.white },
    margin: [0.4, MX, 0.6, MX],
    objects: [
      { rect: { x: MX, y: 1.18, w: 0.9, h: 0.06, fill: { color: C.accent1 } } },
      { placeholder: { options: { name: "title", type: "title", x: MX, y: 0.35, w: W - 2 * MX, h: 0.8, fontSize: 28, bold: true, color: C.text1, valign: "bottom", align: "left", margin: 0 }, text: "" } },
      { line: { x: MX, y: H - 0.5, w: W - 2 * MX, h: 0, line: { color: HEX.line, width: 0.75 } } },
      { text: { text: footer, options: { x: MX, y: H - 0.45, w: 9, h: 0.3, fontSize: 10, color: C.accent6, margin: 0 } } },
    ],
    slideNumber: { x: W - 1.2, y: H - 0.45, w: 0.6, h: 0.3, fontSize: 10, color: C.accent6, align: "right" },
  });
  return pres;
}

// ---- slide helpers ------------------------------------------------------------------------------
function fitImage(slide, file, x, y, w, h, opts = {}) {
  const d = sizeOf(fs.readFileSync(file));
  const r = Math.min(w / d.width, h / d.height);
  const iw = d.width * r, ih = d.height * r;
  const ix = opts.align === "left" ? x : x + (w - iw) / 2;
  const iy = opts.valign === "top" ? y : y + (h - ih) / 2;
  slide.addImage({ path: file, x: ix, y: iy, w: iw, h: ih, altText: opts.alt || path.basename(file), objectName: opts.name || path.basename(file),
    ...(opts.border ? { line: { color: HEX.line, width: 0.75 } } : {}) });
  return { x: ix, y: iy, w: iw, h: ih };
}
function card(slide, pres, x, y, w, h, o = {}) {
  const C = pres.SchemeColor;
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.08, fill: { color: o.fill || HEX.soft }, line: { color: o.lineColor || HEX.line, width: 0.75 }, objectName: o.name || "card" });
  let ty = y + 0.18;
  if (o.num !== undefined) {
    slide.addShape(pres.shapes.OVAL, { x: x + 0.2, y: y + 0.2, w: 0.46, h: 0.46, fill: { color: o.accent || C.accent1 }, line: { color: o.accent || C.accent1 } });
    slide.addText(String(o.num), { x: x + 0.2, y: y + 0.2, w: 0.46, h: 0.46, fontSize: 15, bold: true, color: C.background1, align: "center", valign: "middle", margin: 0, isTextBox: true });
  }
  const tx = o.num !== undefined ? x + 0.8 : x + 0.25;
  if (o.title) {
    slide.addText(o.title, { x: tx, y: ty, w: w - (tx - x) - 0.2, h: 0.52, fontSize: o.titleSize || 17, bold: true, color: o.titleColor || C.text1, valign: "middle", margin: 0, isTextBox: true });
    ty += 0.62;
  }
  if (o.body) {
    const items = [].concat(o.body);
    slide.addText(items.map((t, i) => ({ text: t, options: { bullet: o.bullets ? { indent: 14 } : false, breakLine: i < items.length - 1, paraSpaceAfter: 5 } })),
      { x: x + 0.25, y: ty, w: w - 0.45, h: y + h - ty - 0.15, fontSize: o.size || 14, color: HEX.muted, valign: "top", margin: 0, isTextBox: true });
  }
}
function stat(slide, pres, x, y, w, value, label, o = {}) {
  const C = pres.SchemeColor;
  slide.addText(value, { x, y, w, h: o.vh || 0.95, fontSize: o.size || 44, bold: true, color: o.color || C.accent1, margin: 0, valign: "bottom", align: o.align || "left", isTextBox: true });
  slide.addText(label, { x, y: y + (o.vh || 0.95) + 0.05, w, h: o.lh || 0.7, fontSize: o.lsize || 13, color: HEX.muted, margin: 0, valign: "top", align: o.align || "left", isTextBox: true });
}
function bullets(slide, items, x, y, w, h, o = {}) {
  slide.addText(items.map((t, i) => {
    const runs = typeof t === "string" ? [{ text: t }] : t;
    return runs.map((r, j) => ({ text: r.text, options: { ...(r.options || {}), ...(j === 0 ? { bullet: { indent: 18 } } : {}), ...(j === runs.length - 1 && i < items.length - 1 ? { breakLine: true } : {}), paraSpaceAfter: o.gap ?? 10 } }));
  }).flat(), { x, y, w, h, fontSize: o.size || 18, color: o.color || HEX.ink, valign: "top", margin: 0, isTextBox: true });
}
function table(slide, pres, rows, x, y, w, o = {}) {
  const head = rows[0].map((t) => ({ text: t, options: { bold: true, color: HEX.white, fill: { color: HEX.ink2 }, fontSize: o.size || 13 } }));
  const body = rows.slice(1).map((r, i) => r.map((t, j) => ({ text: String(t), options: { fontSize: o.size || 13, color: HEX.ink, fill: { color: i % 2 ? HEX.white : HEX.soft }, bold: o.boldFirst && j === 0, align: o.align ? o.align[j] : "left" } })));
  slide.addTable([head, ...body], { x, y, w, colW: o.colW, border: { type: "solid", pt: 0.5, color: HEX.line }, margin: [0.05, 0.1, 0.05, 0.1], valign: "middle", rowH: o.rowH, autoPage: false });
}
function pill(slide, pres, x, y, w, text, color) {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h: 0.36, rectRadius: 0.18, fill: { color }, line: { color } });
  slide.addText(text, { x, y, w, h: 0.36, fontSize: 12, bold: true, color: HEX.white, align: "center", valign: "middle", margin: 0, isTextBox: true });
}

async function save(pres, file) {
  await pres.writeFile({ fileName: file });
  await applyTheme(file, THEME);
  console.log("wrote", file);
}

module.exports = { pptxgen, THEME, HEX, W, H, MX, newDeck, fitImage, card, stat, bullets, table, pill, save, asset, paperFig, ROOT };
