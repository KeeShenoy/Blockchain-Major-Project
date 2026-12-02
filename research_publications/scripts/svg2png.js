// Rasterizes every figures/*.svg of paper_1 to a 300-dpi PNG next to it (for Word and PowerPoint).
// Usage (Windows or Linux): NODE_PATH=<dir with sharp> node svg2png.js <figures-dir> [dpi]
"use strict";
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const dir = process.argv[2];
const dpi = Number(process.argv[3] || 300);
(async () => {
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".svg"))) {
    const svg = fs.readFileSync(path.join(dir, f));
    const out = path.join(dir, f.replace(/\.svg$/, ".png"));
    // SVG user units are px at 96 dpi; scale to the requested dpi.
    await sharp(svg, { density: Math.round(96 * dpi / 96) * 1 }).resize({ width: undefined }).png().toFile(out);
    const meta = await sharp(out).metadata();
    console.log(`${f} -> ${path.basename(out)} ${meta.width}x${meta.height}`);
  }
})();
