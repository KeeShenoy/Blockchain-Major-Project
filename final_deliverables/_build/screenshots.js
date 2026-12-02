// Captures the four demo pages from a running demo (bash demo/start_demo.sh).
//   NODE_PATH=<dir with puppeteer-core> node screenshots.js <outdir>
const puppeteer = require("puppeteer-core");
const path = require("path");
const fs = require("fs");
const OUT = process.argv[2];
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({ executablePath: EDGE, headless: "new", args: ["--no-first-run"] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });
  await page.goto("http://127.0.0.1:8787", { waitUntil: "networkidle0" });
  const nav = async (label) => {
    await page.evaluate((text) => {
      const b = [...document.querySelectorAll("nav button, aside button, button")].find((x) => x.textContent.trim() === text);
      if (!b) throw new Error("no nav " + text);
      b.click();
    }, label);
    await sleep(2500);
  };
  const clickButton = async (text) => {
    await page.evaluate((t) => {
      const b = [...document.querySelectorAll("button")].find((x) => x.textContent.trim().startsWith(t) && !x.disabled);
      if (!b) throw new Error("no button " + t);
      b.click();
    }, text);
  };
  const shot = async (name, full = true) => {
    await page.screenshot({ path: path.join(OUT, name), fullPage: full });
    console.log("saved", name);
  };

  await nav("Dashboard");
  await shot("01_dashboard.png");
  await nav("Credential & Batch");
  await shot("02_credential_batch.png");
  await nav("ZK Proof");
  await clickButton("Generate");
  await sleep(6000);
  await shot("03_zk_proof_generated.png");
  await clickButton("Verify");
  await sleep(6000);
  await shot("04_zk_proof_verified.png");
  await nav("Benchmark Results");
  await sleep(1500);
  await shot("05_benchmarks.png");
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });
  await shot("05b_benchmarks_top.png", false);
  await nav("Dashboard");
  await shot("06_dashboard_after.png");
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
