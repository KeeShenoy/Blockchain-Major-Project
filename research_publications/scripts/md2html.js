#!/usr/bin/env node
// Minimal Markdown -> HTML for the evaluation report (headings, paragraphs, lists, tables, code,
// emphasis, links, rules, checkboxes). Used only to print the report to PDF; the .md is the source.
"use strict";
const fs = require("fs");
const [inPath, outPath] = process.argv.slice(2);
const lines = fs.readFileSync(inPath, "utf8").replace(/\r\n/g, "\n").split("\n");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const inline = (s) => esc(s)
  .replace(/`([^`]+)`/g, "<code>$1</code>")
  .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
  .replace(/(^|[^*])\*([^*]+)\*/g, "$1<em>$2</em>")
  .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
  .replace(/^\[ \] /, "☐ ").replace(/^\[x\] /, "☑ ");
let html = "";
let i = 0;
let title = "";
while (i < lines.length) {
  const l = lines[i];
  if (/^\s*$/.test(l)) { i++; continue; }
  let m;
  if ((m = /^(#{1,4})\s+(.*)$/.exec(l))) {
    const n = m[1].length;
    if (n === 1 && !title) title = m[2];
    html += `<h${n}>${inline(m[2])}</h${n}>\n`; i++; continue;
  }
  if (/^---+\s*$/.test(l)) { html += "<hr>\n"; i++; continue; }
  if (/^\|/.test(l)) {
    const rows = [];
    while (i < lines.length && /^\|/.test(lines[i])) rows.push(lines[i++]);
    const cells = (r) => r.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map((c) => c.trim());
    html += "<table><thead><tr>" + cells(rows[0]).map((c) => `<th>${inline(c)}</th>`).join("") + "</tr></thead><tbody>";
    for (const r of rows.slice(2)) html += "<tr>" + cells(r).map((c) => `<td>${inline(c)}</td>`).join("") + "</tr>";
    html += "</tbody></table>\n";
    continue;
  }
  if (/^>\s?/.test(l)) {
    let q = "";
    while (i < lines.length && /^>\s?/.test(lines[i])) q += lines[i++].replace(/^>\s?/, "") + " ";
    html += `<blockquote>${inline(q.trim())}</blockquote>\n`;
    continue;
  }
  if (/^\s*([-*]|\d+\.)\s+/.test(l)) {
    const ordered = /^\s*\d+\./.test(l);
    const items = [];
    while (i < lines.length && (/^\s*([-*]|\d+\.)\s+/.test(lines[i]) || (/^\s{2,}\S/.test(lines[i]) && items.length))) {
      if (/^\s*([-*]|\d+\.)\s+/.test(lines[i]) && !/^\s{4,}/.test(lines[i])) items.push(lines[i].replace(/^\s*([-*]|\d+\.)\s+/, ""));
      else items[items.length - 1] += " " + lines[i].trim();
      i++;
    }
    const tag = ordered ? "ol" : "ul";
    html += `<${tag}>` + items.map((t) => `<li>${inline(t)}</li>`).join("") + `</${tag}>\n`;
    continue;
  }
  let p = "";
  while (i < lines.length && !/^\s*$/.test(lines[i]) && !/^(#|\||>|---|\s*([-*]|\d+\.)\s)/.test(lines[i])) p += lines[i++] + " ";
  html += `<p>${inline(p.trim())}</p>\n`;
}
const page = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(title)}</title><style>
@page { size: A4; margin: 18mm 17mm 20mm; }
html { font-family: "Segoe UI", Arial, sans-serif; font-size: 9.6pt; color: #1b1b1b; background: #fff; line-height: 1.42; }
body { margin: 0; }
h1 { font-size: 19pt; margin: 0 0 6pt; color: #0f2d52; }
h2 { font-size: 13pt; margin: 16pt 0 5pt; color: #0f2d52; border-bottom: 1px solid #c9d3e0; padding-bottom: 2pt; break-after: avoid; }
h3 { font-size: 11pt; margin: 11pt 0 4pt; color: #22436d; break-after: avoid; }
h4 { font-size: 10pt; margin: 9pt 0 3pt; break-after: avoid; }
p { margin: 4pt 0; }
ul, ol { margin: 3pt 0 5pt 0; padding-left: 18pt; }
li { margin: 1.5pt 0; }
table { border-collapse: collapse; width: 100%; margin: 6pt 0 8pt; font-size: 8.4pt; break-inside: auto; }
th, td { border: 1px solid #c9d0d8; padding: 3pt 5pt; vertical-align: top; text-align: left; }
th { background: #eef2f7; }
tr { break-inside: avoid; }
code { font-family: Consolas, "Courier New", monospace; font-size: 0.9em; background: #f3f3f1; padding: 0 2px; }
blockquote { margin: 6pt 0; padding: 5pt 9pt; background: #fff7e6; border-left: 3px solid #e0a100; }
hr { border: 0; border-top: 1px solid #d0d0d0; margin: 10pt 0; }
a { color: #1a4f8b; text-decoration: none; }
</style></head><body>
${html}</body></html>`;
fs.writeFileSync(outPath, page);
console.log("wrote", outPath);
