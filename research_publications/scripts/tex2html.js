#!/usr/bin/env node
// Renders the LaTeX subset used by research_publications/paper_1/manuscript.tex to a two-column,
// IEEE-like HTML page (math via KaTeX), which scripts/print_pdf.ps1 prints to PDF. It exists only
// because the authoring environment has no TeX installation; manuscript.tex is the source of truth
// and should be compiled with pdflatex + bibtex (IEEEtran) for submission.
//
//   KATEX_DIR=~/.cache/research-build/node_modules/katex node tex2html.js <manuscript.tex> <out.html>
"use strict";
const fs = require("fs");
const path = require("path");
// PANDOC_MODE=1 emits TeX maths in pandoc's HTML math spans (for native Word equations via
// pandoc), PNG figures, and WIDE markers around full-width floats, instead of KaTeX output.
const PANDOC = process.env.PANDOC_MODE === "1";
const katex = PANDOC ? null : require(path.join(process.env.KATEX_DIR || "katex", "dist", "katex.js"));

const [texPath, outPath] = process.argv.slice(2);
const baseDir = path.dirname(texPath);
let src = fs.readFileSync(texPath, "utf8").replace(/\r\n/g, "\n");

// ---------------------------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------------------------
const stripComments = (s) => s.split("\n").map((l) => l.replace(/(^|[^\\])%.*$/, "$1")).join("\n");

// Returns [content, endIndex] for a brace group starting at s[i] === "{".
function group(s, i) {
  if (s[i] !== "{") throw new Error("expected { at " + i + ": " + s.slice(i, i + 40));
  let depth = 0;
  for (let j = i; j < s.length; j++) {
    if (s[j] === "\\") { j++; continue; }
    if (s[j] === "{") depth++;
    else if (s[j] === "}") { depth--; if (depth === 0) return [s.slice(i + 1, j), j + 1]; }
  }
  throw new Error("unbalanced braces");
}
const skipSpace = (s, i) => { while (i < s.length && /\s/.test(s[i])) i++; return i; };
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const roman = (n) => [["M", 1000], ["CM", 900], ["D", 500], ["CD", 400], ["C", 100], ["XC", 90], ["L", 50], ["XL", 40], ["X", 10], ["IX", 9], ["V", 5], ["IV", 4], ["I", 1]]
  .reduce((acc, [r, v]) => { while (n >= v) { acc += r; n -= v; } return acc; }, "");

// Macros from \newcommand, passed to KaTeX.
const macros = {};
for (const m of src.matchAll(/\\newcommand\{\\(\w+)\}\{/g)) {
  const [body] = group(src, m.index + m[0].length - 1);
  macros["\\" + m[1]] = body;
}

let body = stripComments(src.slice(src.indexOf("\\begin{document}") + 16, src.indexOf("\\end{document}")));
// Inline \input of generated tables.
body = body.replace(/\\input\{([^}]+)\}/g, (_, f) => stripComments(fs.readFileSync(path.join(baseDir, f.endsWith(".tex") ? f : f + ".tex"), "utf8")));

// ---------------------------------------------------------------------------------------------
// Pass 1: numbering of labels and citations
// ---------------------------------------------------------------------------------------------
const labels = {};
const citeOrder = [];
{
  let sec = 0, sub = 0, fig = 0, tab = 0, eq = 0;
  const thm = {};
  const re = /\\(section|subsection)\*?\{|\\begin\{(figure\*?|table\*?|equation|align|multline|definition|lemma|theorem|claim|remark)\}|\\label\{([^}]+)\}|\\nonumber|\\\\|\\end\{(align|figure\*?|table\*?|equation|multline|definition|lemma|theorem|claim|remark)\}|\\cite\{([^}]+)\}/g;
  let current = null, inAlign = false, alignLineNumbered = true, env = [];
  let m;
  while ((m = re.exec(body))) {
    if (m[1]) {
      const starred = body[m.index + m[1].length + 1] === "*";
      if (starred) continue;
      if (m[1] === "section") { sec++; sub = 0; current = roman(sec); } else { sub++; current = String.fromCharCode(64 + sub); current = roman(sec) + "-" + current; }
    } else if (m[2]) {
      const e = m[2];
      env.push(e);
      if (e.startsWith("figure")) { fig++; current = String(fig); }
      else if (e.startsWith("table")) { tab++; current = roman(tab); }
      else if (e === "equation" || e === "multline") { eq++; current = String(eq); }
      else if (e === "align") { inAlign = true; alignLineNumbered = true; current = null; }
      else { thm[e] = (thm[e] || 0) + 1; current = String(thm[e]); }
    } else if (m[3]) {
      if (inAlign) { eq++; current = String(eq); alignLineNumbered = "labelled"; }
      labels[m[3]] = current;
    } else if (m[0] === "\\nonumber") {
      if (inAlign) alignLineNumbered = false;
    } else if (m[0] === "\\\\") {
      if (inAlign) { if (alignLineNumbered === true) eq++; alignLineNumbered = true; }
    } else if (m[4]) {
      if (m[4] === "align") { if (alignLineNumbered === true) eq++; inAlign = false; }
      env.pop();
    } else if (m[5]) {
      for (const k of m[5].split(",").map((x) => x.trim())) if (!citeOrder.includes(k)) citeOrder.push(k);
    }
  }
}
const citeNum = (k) => citeOrder.indexOf(k) + 1;

// ---------------------------------------------------------------------------------------------
// Math
// ---------------------------------------------------------------------------------------------
function renderMath(tex, display) {
  tex = tex.replace(/\\label\{[^}]*\}/g, "").replace(/\\nonumber/g, "");
  tex = tex.replace(/\\eqref\{([^}]+)\}/g, (_, k) => `(${labels[k] || "?"})`).replace(/\\ref\{([^}]+)\}/g, (_, k) => labels[k] || "?");
  tex = tex.replace(/\\text\{([^}]*)\}/g, "\\text{$1}");
  if (PANDOC) {
    // Expand the document's argument-free macros so Word's equation engine needs no preamble.
    for (const [name, body] of Object.entries(macros)) {
      tex = tex.replace(new RegExp(name.replace(/\\/g, "\\\\") + "(?![a-zA-Z])", "g"), () => body);
    }
    tex = tex.replace(/\\!/g, "").replace(/\\tfrac/g, "\\frac");
    tex = tex.replace(/\s*\n\s*/g, " ").trim();
    return display ? `$$${esc(tex)}$$` : `$${esc(tex)}$`;
  }
  return katex.renderToString(tex, { displayMode: display, throwOnError: false, macros, strict: "ignore" });
}

// ---------------------------------------------------------------------------------------------
// Inline text
// ---------------------------------------------------------------------------------------------
function inline(s) {
  let out = "";
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === "$") {
      const j = s.indexOf("$", i + 1);
      out += renderMath(s.slice(i + 1, j), false);
      i = j + 1;
    } else if (c === "\\") {
      const m = /^\\([a-zA-Z]+|[\s\S])/.exec(s.slice(i));
      const name = m[1];
      i += m[0].length;
      // LaTeX ignores spaces after a control word.
      if (/^[a-zA-Z]+$/.test(name) && ["textmu", "small", "footnotesize", "centering", "noindent", "par"].includes(name)) i = skipSpace(s, i);
      const arg = () => { i = skipSpace(s, i); const [g, e] = group(s, i); i = e; return g; };
      switch (name) {
        case "emph": case "textit": out += `<em>${inline(arg())}</em>`; break;
        case "textbf": out += `<strong>${inline(arg())}</strong>`; break;
        case "texttt": out += `<code>${inline(arg())}</code>`; break;
        case "url": { const u = arg(); out += `<a href="${u}">${esc(u)}</a>`; break; }
        case "cite": {
          i = skipSpace(s, i);
          let note = null;
          if (s[i] === "[") { const e = s.indexOf("]", i); note = s.slice(i + 1, e); i = e + 1; }
          const ks = arg().split(",").map((k) => citeNum(k.trim()));
          out += note ? `[${ks.join(", ")}, ${inline(note)}]` : `[${ks.join("], [")}]`;
          break;
        }
        case "ref": out += labels[arg()] || "?"; break;
        case "eqref": out += `(${labels[arg()] || "?"})`; break;
        case "label": arg(); break;
        case "textmu": out += "µ"; break;
        case "IEEEPARstart": { const a = arg(), b = arg(); out += `<span class="dropcap">${a}</span>${b.toUpperCase()}`; break; }
        case "small": case "footnotesize": case "centering": case "noindent": case "par": break;
        case "setlength": arg(); arg(); break;
        case "%": out += "%"; break;
        case "_": out += "_"; break;
        case "&": out += "&amp;"; break;
        case "#": out += "#"; break;
        case ",": out += "&thinsp;"; break;
        case " ": case "\n": out += " "; break;
        case "~": { const ch = s[i] === "{" ? arg() : s[i++]; out += ({ n: "ñ", a: "ã", o: "õ" })[ch] || ch; break; }
        case "c": { const ch = arg(); out += ({ a: "ą", c: "ç", e: "ę" })[ch] || ch; break; }
        case "\\": out += "<br>"; break;
        case "^": { i = skipSpace(s, i); if (s[i] === "{") arg(); out += "^"; break; }
        case "\"": { const ch = s[i] === "{" ? arg() : s[i++]; out += ({ o: "ö", u: "ü", a: "ä" })[ch] || ch; break; }
        case "'": { const ch = s[i] === "{" ? arg() : s[i++]; out += ({ e: "é", a: "á" })[ch] || ch; break; }
        default: out += esc("\\" + name);
      }
    } else if (c === "{" ) {
      const [g, e] = group(s, i);
      out += g === "," ? "," : inline(g);
      i = e;
    } else if (c === "~") { out += "&nbsp;"; i++; }
    else if (s.startsWith("---", i)) { out += "—"; i += 3; }
    else if (s.startsWith("--", i)) { out += "–"; i += 2; }
    else if (s.startsWith("``", i)) { out += "“"; i += 2; }
    else if (s.startsWith("''", i)) { out += "”"; i += 2; }
    else if (c === "<") { out += "&lt;"; i++; }
    else if (c === ">") { out += "&gt;"; i++; }
    else { out += c; i++; }
  }
  return out;
}

// ---------------------------------------------------------------------------------------------
// Blocks
// ---------------------------------------------------------------------------------------------
function tabular(spec, content) {
  const rows = content.replace(/\\(toprule|midrule|bottomrule|addlinespace)/g, (_, r) => `\\\\@@${r}@@`)
    .split(/\\\\/).map((r) => r.trim()).filter((r) => r.length);
  let html = "<table class='tab'>";
  let rule = "";
  let headerDone = false;
  for (const r of rows) {
    const rm = /^@@(\w+)@@\s*$/.exec(r);
    if (rm) { rule = rm[1]; if (rule === "midrule") headerDone = true; continue; }
    let rowText = r.replace(/@@\w+@@/g, "");
    const cells = [];
    let depth = 0, cur = "";
    for (let k = 0; k < rowText.length; k++) {
      const ch = rowText[k];
      if (ch === "\\") { cur += ch + rowText[k + 1]; k++; continue; }
      if (ch === "{") depth++;
      if (ch === "}") depth--;
      if (ch === "$") { const j = rowText.indexOf("$", k + 1); cur += rowText.slice(k, j + 1); k = j; continue; }
      if (ch === "&" && depth === 0) { cells.push(cur); cur = ""; continue; }
      cur += ch;
    }
    cells.push(cur);
    const tag = headerDone ? "td" : "th";
    const cls = [rule === "addlinespace" ? "gap" : "", rule === "toprule" ? "top" : ""].join(" ").trim();
    html += `<tr class="${cls}">` + cells.map((c, idx) => {
      c = c.trim();
      const mc = /^\\multicolumn\{(\d+)\}\{\w\}\{([\s\S]*)\}$/.exec(c);
      if (mc) return `<${tag} colspan="${mc[1]}" class="c">${inline(mc[2])}</${tag}>`;
      const align = (spec.replace(/@\{\}|p\{[^}]*\}/g, (x) => (x.startsWith("p") ? "l" : "")))[idx] || "l";
      return `<${tag} class="${align}">${inline(c)}</${tag}>`;
    }).join("") + "</tr>";
    rule = "";
  }
  return html + "</table>";
}

function convert(s) {
  let out = "";
  let i = 0;
  let para = "";
  const flush = () => { const t = para.trim(); if (t) out += `<p>${inline(t)}</p>\n`; para = ""; };
  let secN = 0, subN = 0;
  while (i < s.length) {
    if (s.startsWith("\n\n", i)) { flush(); i += 2; continue; }
    const m = /^\\(section|subsection)(\*?)\{/.exec(s.slice(i));
    if (m) {
      flush();
      const [title, e] = group(s, i + m[0].length - 1);
      i = e;
      if (m[1] === "section") {
        if (m[2]) out += `<h2 class="sec">${inline(title)}</h2>\n`;
        else { secN++; subN = 0; out += `<h2 class="sec">${roman(secN)}. ${inline(title).toUpperCase()}</h2>\n`; }
      } else { subN++; out += `<h3>${String.fromCharCode(64 + subN)}. ${inline(title)}</h3>\n`; }
      const lab = /^\s*\\label\{([^}]+)\}/.exec(s.slice(i));
      if (lab) i += lab[0].length;
      continue;
    }
    const b = /^\\begin\{([a-zA-Z*]+)\}(\[[^\]]*\])?/.exec(s.slice(i));
    if (b) {
      flush();
      const envName = b[1];
      const endTag = `\\end{${envName}}`;
      const start = i + b[0].length;
      // find matching end (no nesting of the same env in this manuscript, except tabular in table)
      const end = s.indexOf(endTag, start);
      const inner = s.slice(start, end);
      i = end + endTag.length;
      const opt = b[2] ? b[2].slice(1, -1) : null;
      out += block(envName, inner, opt);
      continue;
    }
    if (s.startsWith("\\maketitle", i)) { flush(); out += titleBlock(); i += 10; continue; }
    if (s.startsWith("\\bibliographystyle", i)) { i = group(s, i + 18)[1]; continue; }
    if (s.startsWith("\\bibliography", i)) { flush(); i = group(s, i + 13)[1]; out += bibliography(); continue; }
    if (s.startsWith("\\title{", i)) { [meta.title, i] = group(s, i + 6); continue; }
    if (s.startsWith("\\author{", i)) { [meta.author, i] = group(s, i + 7); continue; }
    para += s[i];
    i++;
  }
  flush();
  return out;
}

const meta = { title: "", author: "" };
function titleBlock() {
  let author = meta.author;
  let thanks = "";
  author = author.replace(/\\thanks\{/, (x) => "\u0000");
  const k = author.indexOf("\u0000");
  if (k >= 0) { const [t] = group("{" + author.slice(k + 1), 0); thanks = t; author = author.slice(0, k); }
  return `<header class="title"><h1>${inline(meta.title)}</h1><div class="authors">${inline(author)}</div>` +
    (thanks ? `<div class="thanks">${inline(thanks)}</div>` : "") + "</header>\n";
}

function captionOf(inner) {
  const k = inner.indexOf("\\caption{");
  if (k < 0) return ["", inner];
  const [c, e] = group(inner, k + 8);
  return [c, inner.slice(0, k) + inner.slice(e)];
}
function labelOf(inner) { const m = /\\label\{([^}]+)\}/.exec(inner); return m ? m[1] : null; }

function block(env, inner, opt) {
  const lab = labelOf(inner);
  switch (env) {
    case "abstract": return `<div class="abstract"><strong><em>Abstract</em>—</strong>${inline(inner.trim())}</div>\n`;
    case "IEEEkeywords": return `<div class="keywords"><strong><em>Index Terms</em>—</strong>${inline(inner.trim())}</div>\n`;
    case "itemize": case "enumerate": {
      const items = inner.split(/\\item\b/).slice(1).map((x) => `<li>${inline(x.trim())}</li>`).join("");
      return env === "itemize" ? `<ul>${items}</ul>\n` : `<ol>${items}</ol>\n`;
    }
    case "equation": case "multline": case "align": {
      let tex = inner.trim();
      if (env === "align") tex = `\\begin{aligned}${tex}\\end{aligned}`;
      if (env === "multline") tex = `\\begin{gathered}${tex}\\end{gathered}`;
      const nums = [];
      if (env === "align") {
        for (const line of inner.split(/\\\\/)) { const l = labelOf(line); if (l) nums.push(labels[l]); }
      } else if (lab) nums.push(labels[lab]);
      if (PANDOC) {
        // Word has no equation numbering; carry the number inside the equation, right of a gap.
        let numbered = inner.trim();
        if (env === "align") {
          numbered = inner.split(/\\\\/).map((line) => {
            const l = labelOf(line);
            return l ? `${line.trim()}\\qquad\\text{(${labels[l]})}` : line.trim();
          }).join("\\\\");
          numbered = `\\begin{aligned}${numbered}\\end{aligned}`;
        } else {
          if (env === "multline") numbered = `\\begin{gathered}${numbered}\\end{gathered}`;
          if (nums.length) numbered += `\\qquad\\text{(${nums[0]})}`;
        }
        return `<p class="equation">${renderMath(numbered, true)}</p>\n`;
      }
      return `<div class="eq"><div class="eqbody">${renderMath(tex, true)}</div><div class="eqnum">${nums.map((n) => `(${n})`).join("<br>")}</div></div>\n`;
    }
    case "definition": case "lemma": case "theorem": case "claim": case "remark": {
      const name = env[0].toUpperCase() + env.slice(1);
      const num = lab ? labels[lab] : "";
      const style = env === "definition" || env === "remark" ? "" : " class='thm'";
      return `<div${style}><p><strong>${name} ${num}${opt ? ` (${inline(opt)})` : ""}:</strong> <em>${convert(inner).replace(/^<p>|<\/p>\n?$/g, "")}</em></p></div>\n`;
    }
    case "proof": return `<div class="proof"><p><em>Proof:</em> ${convert(inner).replace(/^<p>|<\/p>\n?$/g, "")} <span class="qed">∎</span></p></div>\n`;
    case "figure": case "figure*": {
      const [cap, rest] = captionOf(inner);
      const g = /\\includegraphics(\[[^\]]*\])?\{([^}]+)\}/.exec(rest);
      const svg = g[2].replace(/\.pdf$/, PANDOC ? ".png" : ".svg");
      const wide = env.endsWith("*") ? " wide" : "";
      if (PANDOC) {
        const body = `<p><img src="${svg}" alt="Figure ${labels[lab]}"></p>\n<p class="caption">Fig. ${labels[lab]}. ${inline(cap)}</p>\n`;
        return wide ? `<p>[[WIDE-START]]</p>\n${body}<p>[[WIDE-END]]</p>\n` : body;
      }
      return `<figure class="fig${wide}"><img src="${svg}"><figcaption><span class="lbl">Fig. ${labels[lab]}.</span> ${inline(cap)}</figcaption></figure>\n`;
    }
    case "table": case "table*": {
      const [cap, rest] = captionOf(inner);
      const t = /\\begin\{tabular\}\{((?:[^{}]|\{[^{}]*\})*)\}([\s\S]*?)\\end\{tabular\}/.exec(rest);
      const wide = env.endsWith("*") ? " wide" : "";
      if (PANDOC) {
        const body = `<p class="caption">TABLE ${labels[lab]}</p>\n<p class="caption">${inline(cap)}</p>\n${tabular(t[1], t[2])}\n`;
        // Tables with many columns cannot fit one Word column; let them span the page.
        const columns = t[1].replace(/@\{\}|\{[^}]*\}/g, "").replace(/[^lcrp]/g, "").length;
        return wide || columns >= 8 ?`<p>[[WIDE-START]]</p>\n${body}<p>[[WIDE-END]]</p>\n` : body;
      }
      return `<figure class="tbl${wide}"><figcaption><span class="lbl">TABLE ${labels[lab]}</span><br>${inline(cap)}</figcaption>${tabular(t[1], t[2])}</figure>\n`;
    }
    default: return convert(inner);
  }
}

// ---------------------------------------------------------------------------------------------
// Bibliography (IEEE-like formatting of the cited entries, in citation order)
// ---------------------------------------------------------------------------------------------
// BibTeX accent escapes (e.g. {\"o}, {\l}, {\k{a}}) to Unicode.
function deaccent(v) {
  const marks = { '"': "̈", "'": "́", "`": "̀", "~": "̃", "^": "̂", k: "̨", c: "̧", v: "̌" };
  v = v.replace(/\{\\l\}/g, "ł").replace(/\{\\L\}/g, "Ł");
  v = v.replace(/\{\\(["'`~^]|[kcv])\s*\{?([A-Za-z])\}?\}/g, (_, m, ch) => (ch + marks[m]).normalize("NFC"));
  return v;
}
function parseBib(text) {
  const entries = {};
  text = stripComments(text);
  for (const m of text.matchAll(/@(\w+)\{([^,]+),/g)) {
    const startBody = m.index + m[0].length - (m[2].length + 2);
    const [content] = group(text, text.indexOf("{", m.index));
    const fields = {};
    const fieldRe = /(\w+)\s*=\s*/g;
    let fm;
    const c = content.slice(content.indexOf(",") + 1);
    while ((fm = fieldRe.exec(c))) {
      let j = fm.index + fm[0].length;
      let value;
      if (c[j] === "{") { const [v, e] = group(c, j); value = v; fieldRe.lastIndex = e; }
      else { const e = c.indexOf(",", j); value = c.slice(j, e < 0 ? undefined : e).trim(); fieldRe.lastIndex = e < 0 ? c.length : e; }
      fields[fm[1].toLowerCase()] = deaccent(value);
    }
    entries[m[2].trim()] = { type: m[1].toLowerCase(), ...fields };
    void startBody;
  }
  return entries;
}
function authorsIEEE(a) {
  const names = a.split(/\s+and\s+/).map((n) => {
    n = n.trim();
    if (/^\{[^{}]*\}$/.test(n)) return n.slice(1, -1); // corporate or mononym, e.g. {Al Kindi}
    // A braced group is the (multi-word) last name, e.g. Cyprien {Delpech de Saint Guilhem}.
    const braced = /^(.*?)\s*\{([^{}]+)\}\s*$/.exec(n);
    const parts = braced ? braced[1].split(/\s+/).filter(Boolean) : n.replace(/[{}]/g, "").split(/\s+/);
    const last = braced ? braced[2] : parts.pop();
    if (/^(Al Kindi)$/.test(n)) return n;
    return parts.map((p) => (p.includes("-") ? p.split("-").map((q) => q[0] + ".").join("-") : p[0] + ".")).join(" ") + " " + last;
  });
  if (names.length > 6) return names[0] + " et al.";
  return names.length <= 2 ? names.join(" and ") : names.slice(0, -1).join(", ") + ", and " + names[names.length - 1];
}
function bibliography() {
  const bib = parseBib(fs.readFileSync(path.join(baseDir, "references.bib"), "utf8"));
  let html = `<h2 class="sec">REFERENCES</h2>\n<ol class="refs">`;
  for (const key of citeOrder) {
    const e = bib[key];
    if (!e) { html += `<li>[missing: ${esc(key)}]</li>`; continue; }
    const au = e.author ? inline(authorsIEEE(e.author)) + ", " : "";
    const title = inline(e.title || "");
    let where = "";
    if (e.type === "article") where = `<em>${inline(e.journal)}</em>` + (e.volume ? `, vol. ${e.volume}` : "") + (e.number ? `, no. ${e.number}` : "") + (e.pages ? `, pp. ${inline(e.pages)}` : "") + (e.note ? `, ${inline(e.note)}` : "") + `, ${e.year}`;
    else if (e.type === "inproceedings") where = `in <em>${inline(e.booktitle)}</em>` + (e.series ? `, ser. ${inline(e.series)}` : "") + (e.volume ? `, vol. ${e.volume}` : "") + (e.pages ? `, pp. ${inline(e.pages)}` : "") + `, ${e.year}`;
    else if (e.type === "book") where = (e.publisher ? inline(e.publisher) + ", " : "") + e.year + (e.note ? `. ${inline(e.note)}` : "");
    else where = [e.howpublished && inline(e.howpublished), e.year, e.note && inline(e.note)].filter(Boolean).join(", ");
    const doi = e.doi ? `, doi: ${esc(e.doi)}` : "";
    const quoted = e.type === "book" ? `<em>${title}</em>` : `“${title},”`;
    html += `<li>${au}${quoted} ${where}${doi}.</li>`;
  }
  return html + "</ol>\n";
}

// ---------------------------------------------------------------------------------------------
const content = convert(body);
if (PANDOC) {
  // Minimal, semantic HTML for pandoc. Styling is applied afterwards in Word.
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"></head><body>\n${content
    .replace(/<header class="title"><h1>([\s\S]*?)<\/h1><div class="authors">([\s\S]*?)<\/div>(?:<div class="thanks">([\s\S]*?)<\/div>)?<\/header>/,
      (_, t, a, th) => `<h1>${t}</h1>\n<p class="authors">${a}</p>\n${th ? `<p class="thanks">${th}</p>\n` : ""}`)
    .replace(/<div class="abstract">([\s\S]*?)<\/div>/, "<p class=\"abstract\">$1</p>")
    .replace(/<div class="keywords">([\s\S]*?)<\/div>/, "<p class=\"keywords\">$1</p>")
    .replace(/<span class="dropcap">([^<]*)<\/span>/, "$1")
    .replace(/<h2 class="sec">/g, "<h2>")
    // IEEE reference labels: [n] paragraphs instead of an ordered list.
    .replace(/<ol class="refs">([\s\S]*?)<\/ol>/, (_, items) => {
      let n = 0;
      return items.replace(/<li>([\s\S]*?)<\/li>/g, (__, t) => `<p class="ref">[${++n}] ${t}</p>\n`);
    })}\n</body></html>`;
  fs.writeFileSync(outPath, html);
  console.log(`wrote ${outPath} (pandoc mode): ${citeOrder.length} citations, ${Object.keys(labels).length} labels`);
  process.exit(0);
}
const katexDir = path.resolve(process.env.KATEX_DIR || "katex");
const css = fs.readFileSync(path.join(katexDir, "dist", "katex.min.css"), "utf8")
  .replace(/url\(fonts\//g, `url(file://${path.join(katexDir, "dist", "fonts").replace(/\\/g, "/")}/`);
const page = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(meta.title.replace(/\\[a-z]+/g, ""))}</title>
<style>${css}
@page { size: letter; margin: 0.75in 0.62in 0.8in 0.62in; }
html { font-family: "Times New Roman", Times, serif; font-size: 9.6pt; color: #000; background: #fff; }
body { margin: 0; }
.preview-note { font: 7.5pt Arial, sans-serif; color: #666; border: 1px solid #ccc; padding: 3px 6px; margin-bottom: 8px; }
header.title { text-align: center; margin-bottom: 10pt; }
header.title h1 { font-size: 20pt; font-weight: normal; line-height: 1.15; margin: 0 0 8pt; }
.authors { font-size: 10.5pt; margin-bottom: 4pt; }
.thanks { font-size: 7.5pt; color: #333; }
main { column-count: 2; column-gap: 0.24in; text-align: justify; hyphens: auto; }
p { margin: 0; text-indent: 1em; line-height: 1.22; }
h2.sec + p, h3 + p, .abstract + p, .keywords + p { text-indent: 0; }
.abstract, .keywords { font-weight: bold; font-size: 8.6pt; line-height: 1.25; margin-bottom: 6pt; text-align: justify; }
.abstract { font-weight: bold; }
.abstract .katex, .keywords .katex { font-weight: normal; }
h2.sec { font-size: 9.6pt; font-weight: normal; letter-spacing: 0.04em; text-align: center; margin: 10pt 0 4pt; font-variant: small-caps; break-after: avoid; }
h3 { font-size: 9.6pt; font-style: italic; font-weight: normal; margin: 7pt 0 3pt; break-after: avoid; }
.dropcap { float: left; font-size: 2.6em; line-height: 0.85; padding: 2px 3px 0 0; }
.eq { display: flex; align-items: center; margin: 5pt 0; break-inside: avoid; }
.eqbody { flex: 1; overflow: hidden; font-size: 0.96em; }
.eqnum { width: 2.2em; text-align: right; }
.katex-display { margin: 0; }
.thm p, .proof p, div > p { text-indent: 0; }
.thm, .proof, div.def { margin: 4pt 0; }
.qed { float: right; }
ul, ol { margin: 3pt 0 3pt 1.3em; padding: 0; }
li { margin: 1pt 0; line-height: 1.22; }
figure { margin: 8pt 0; break-inside: avoid; text-align: center; }
figure.wide { column-span: all; }
figure img { max-width: 100%; }
figure.fig.wide img { width: 88%; }
figcaption { font-size: 8pt; text-align: left; line-height: 1.25; margin-top: 3pt; }
figure.tbl figcaption { text-align: center; margin: 0 0 4pt; font-variant: small-caps; }
figure.tbl figcaption .lbl { font-variant: normal; }
table.tab { border-collapse: collapse; margin: 0 auto; font-size: 7.6pt; line-height: 1.2; }
table.tab th, table.tab td { padding: 1.2pt 4pt; }
table.tab th { border-bottom: 0.6pt solid #000; font-weight: normal; }
table.tab tr.top th { border-top: 1pt solid #000; }
table.tab tr:first-child th { border-top: 1pt solid #000; }
table.tab tr:last-child td { border-bottom: 1pt solid #000; }
table.tab tr.gap td { padding-top: 4pt; }
.l { text-align: left; } .r { text-align: right; } .c { text-align: center; }
code { font-family: "Courier New", monospace; font-size: 0.92em; word-break: break-all; }
ol.refs { font-size: 7.6pt; line-height: 1.22; padding-left: 2.2em; }
ol.refs li { margin: 1.5pt 0; text-align: left; }
a { color: inherit; text-decoration: none; }
</style></head><body>
<div class="preview-note">Preview rendering of manuscript.tex (HTML + KaTeX, printed by headless Edge) — the authoring environment had no TeX installation. Compile manuscript.tex with pdflatex/bibtex (IEEEtran) for the submission PDF.</div>
${content.replace(/<header class="title">[\s\S]*?<\/header>\n/, (h) => h + "<main>")}</main>
</body></html>`;
fs.writeFileSync(outPath, page);
console.log(`wrote ${outPath}: ${citeOrder.length} citations, ${Object.keys(labels).length} labels`);
const unresolved = [...page.matchAll(/\[missing: [^\]]+\]|>\?</g)].length;
if (unresolved) console.log("WARNING: unresolved references:", unresolved);
