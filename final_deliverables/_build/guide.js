// Builds 4_Laptop_Demo/Laptop_Setup_and_Execution_Guide.docx
const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, AlignmentType, Footer, Header, PageNumber, TableOfContents,
  HeadingLevel, BorderStyle,
} = require("docx");
const C = require("./docx_common.js");
const { H1, H2, H3, bullet, numbered, code, callout, table, image, caption, spacer, pageBreak } = C;

const P = (t, o = {}) => C.P(t, { align: AlignmentType.LEFT, ...o });
const ROOT = path.resolve(__dirname, "..");
const SHOT = (f) => path.join(ROOT, "assets", "screenshots", f);
const OUT = path.join(ROOT, "4_Laptop_Demo", "Laptop_Setup_and_Execution_Guide.docx");
const W = 9638; // A4 text width at 2 cm margins, in DXA

const titlePage = [
  spacer(1800),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new TextRun({ text: "LAPTOP SETUP AND EXECUTION GUIDE", bold: true, size: 40, color: C.COLOR.accent })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 600 }, children: [new TextRun({ text: "Demonstration package for the major project", size: 26, color: C.COLOR.muted })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new TextRun({ text: "An Optimized Transparent Zero-Knowledge Proving Framework for Privacy-Preserving Credential Verification on Ethereum", bold: true, size: 30 })] }),
  spacer(800),
  C.table(["Item", "Value"], [
    ["Package", "Major_Project_Demo_Package.zip (3.8 MB; 15 MB extracted)"],
    ["Runs on", "Windows 10/11 with WSL2 (Ubuntu), or 64-bit Intel/AMD Linux"],
    ["Needs", "Node.js 20 or 22 LTS; internet once, for npm (about 470 MB of packages)"],
    ["Does not need", "Rust, a wallet, an Ethereum test network, or any account or key"],
    ["Guide version", "1.0, December 2026"],
  ], [2600, 7038]),
  spacer(400),
  P("Read the short version, `README_FIRST.txt`, if you only need the commands. This guide explains every step, what each command does, what you should see, and what to do when something goes wrong.", { align: AlignmentType.CENTER }),
  pageBreak(),
];

const toc = [
  new Paragraph({ children: [new TextRun({ text: "Contents", bold: true, size: 32, color: C.COLOR.accent })], spacing: { after: 200 } }),
  new TableOfContents("Contents", { hyperlink: true, headingStyleRange: "1-2" }),
  pageBreak(),
];

const s1 = [
  H1("1. What the demonstration shows"),
  P("The project lets a credential holder prove that their credential belongs to a batch issued by a trusted issuer, without revealing which credential it is. The issuer commits the batch to a Merkle tree built with the Rescue hash and publishes only the 32-byte root to an Ethereum smart contract. The holder generates a zero-knowledge STARK proof of membership with the project's Rust prover; a verifier checks the proof off-chain against the root read from the contract. Nothing about the credential itself, its position in the tree, or its authentication path is revealed."),
  P("On the laptop, all of this runs locally:"),
  table(["Component", "What it is", "Where it runs"], [
    ["Web app", "React user interface (prebuilt, in `frontend/dist`)", "Browser, http://127.0.0.1:8787"],
    ["Local adapter", "Small Node.js server (`frontend/server/index.cjs`). It serves the web app and runs the Rust programs and Hardhat scripts on request", "Node.js, port 8787 (local only)"],
    ["Issuer and prover-verifier", "The project's Rust programs (STARK prover and verifier, built on Winterfell 0.13.1), bundled as ready-to-run Linux binaries", "Started by the adapter for each action"],
    ["Local Ethereum chain", "Hardhat node, a private test blockchain with pre-funded public test accounts", "Node.js, port 8545 (local only)"],
    ["CredentialRegistry", "The project's Solidity contract; stores and serves the batch root", "Deployed to the local chain from the web app"],
  ], [2000, 4800, 2838]),
  spacer(),
  callout("Important for the evaluation", [
    "The smart contract stores the root; it does **not** verify proofs. Proofs are verified off-chain by the Rust verifier against the root read from the contract. This is the project's design, and the web app says so on its dashboard.",
    "No real network, real Ether or private wallet is involved. The local chain is discarded when it is stopped.",
  ]),
];

const s2 = [
  H1("2. What to transfer to the laptop", { newPage: true }),
  P("Copy **two files** to the laptop (USB drive, cloud drive or e-mail):"),
  bullet("`Major_Project_Demo_Package.zip`: the complete project and the demonstration."),
  bullet("`Laptop_Setup_and_Execution_Guide.docx`: this guide (optional on the laptop itself)."),
  P("`README_FIRST.txt` is also inside the ZIP. Nothing else from the development computer is needed.", { before: 80 }),
  H2("2.1 Contents of the ZIP"),
  code([
    "README_FIRST.txt                      short instructions",
    "credential-zkp-project/",
    "  Cargo.toml, Cargo.lock              Rust workspace",
    "  merkle-core/                        Rescue hash, Merkle tree, AIR (Rust)",
    "  issuer/                             credential issuer (Rust)",
    "  prover-verifier/                    STARK prover and verifier (Rust)",
    "  ethereum/                           CredentialRegistry.sol, Hardhat config,",
    "                                      scripts, tests, compiled contract",
    "  frontend/                           dist/ (prebuilt app), server/ (adapter), src/",
    "  evaluation/                         benchmark results, fixtures, scripts",
    "  docs/                               technical documentation",
    "  demo/",
    "    bin/linux-x86_64/issuer           ready-to-run binaries (static Linux",
    "    bin/linux-x86_64/prover-verifier  x86-64; no Rust needed)",
    "    setup.sh  start_demo.sh  stop_demo.sh  selftest.mjs",
  ]),
  H2("2.2 Included and excluded"),
  table(["Item", "In the ZIP?", "Why"], [
    ["All project source code (Rust, Solidity, JavaScript)", "Yes", "Complete and inspectable; the evaluators can read it"],
    ["Ready-to-run prover binaries (Linux x86-64)", "Yes", "No Rust installation is needed for the demonstration"],
    ["Prebuilt web app (`frontend/dist`)", "Yes", "No front-end build step is needed"],
    ["Compiled contract (`ethereum/artifacts`)", "Yes", "Deployment works without compiling Solidity"],
    ["Recorded benchmark results (`evaluation/results`)", "Yes", "Shown on the Benchmark Results page; unchanged originals"],
    ["`ethereum/node_modules` (Hardhat, ethers)", "No", "About 470 MB and platform-specific; `demo/setup.sh` downloads it with `npm ci`"],
    ["`frontend/node_modules`", "No", "Only needed to rebuild the web app (Section 10.3)"],
    ["`target/` (Rust build output, about 2 GB)", "No", "Only needed when building from source (Section 10.1)"],
    ["`ethereum/deployment.json`, issued witnesses, proofs", "No", "Generated state; created fresh during the demonstration"],
    ["Private keys, wallets, passwords, `.env` files", "No", "None are needed. The local chain uses Hardhat's publicly known test accounts"],
  ], [3900, 1100, 4638]),
];

const s3 = [
  H1("3. Laptop requirements", { newPage: true }),
  table(["Requirement", "Minimum", "Recommended"], [
    ["Operating system", "Windows 10 version 2004 (build 19041) or later with WSL2; or 64-bit Linux (Ubuntu 22.04 or later)", "Windows 11, or Windows 10 22H2, with WSL2 and Ubuntu 24.04"],
    ["Processor", "64-bit Intel or AMD (x86-64), virtualization enabled in BIOS/UEFI (for WSL2)", "Any recent 4-core laptop processor"],
    ["Memory (RAM)", "4 GB", "8 GB or more"],
    ["Free disk space", "3 GB (Ubuntu under WSL about 1.5 GB, packages about 0.5 GB, project 15 MB)", "5 GB"],
    ["Node.js", "18 (works, with warnings)", "22 LTS (or 20 LTS)"],
    ["Python 3", "3.8 or later (only to extract the ZIP; Ubuntu includes it)", "As shipped with Ubuntu"],
    ["Web browser", "Any current browser", "Microsoft Edge or Google Chrome"],
    ["Internet", "Once, for `wsl --install` and `npm ci`", "Not needed during the demonstration itself"],
  ], [2000, 3900, 3738]),
  spacer(),
  callout("Apple Mac and ARM computers", [
    "The bundled binaries are for x86-64 Linux. On macOS (Intel or Apple silicon) or an ARM Linux computer, install Rust (https://rustup.rs) and run `bash demo/setup.sh --build-from-source`, which compiles the binaries on that computer. This path has not been tested on a Mac.",
  ], "warn"),
];

const s4 = [
  H1("4. Installation on Windows (WSL2 and Ubuntu)", { newPage: true }),
  P("Skip to Section 4.4 on a computer that already runs Linux. Each step below needs to be done only once per laptop."),
  H2("4.1 Install WSL2 and Ubuntu"),
  numbered("Open **PowerShell as administrator** (Start menu, type PowerShell, right-click, Run as administrator) and run:", "s41"),
  ...code(["wsl --install -d Ubuntu"]),
  numbered("Restart the laptop when asked. After the restart an Ubuntu window opens (otherwise open **Ubuntu** from the Start menu).", "s41"),
  numbered("Ubuntu asks for a new Linux user name and password. Choose them yourself and remember the password; `sudo` asks for it later. It does not need to match the Windows password.", "s41"),
  numbered("Check that it is WSL version 2 (in PowerShell): `wsl -l -v` must show `VERSION 2` for Ubuntu. If it shows 1, run `wsl --set-version Ubuntu 2`.", "s41"),
  callout("If WSL does not install", [
    "\"Virtualization is not enabled\" or error 0x80370102: enable Intel VT-x / AMD-V (SVM) in the BIOS/UEFI settings and try again.",
    "Older Windows 10 builds: install all Windows updates first (`winver` must show build 19041 or later).",
    "College-managed laptops may block WSL; use a personal laptop or ask the lab administrator.",
  ], "warn"),
  H2("4.2 Install Node.js 22 inside Ubuntu"),
  P("All remaining commands are typed in the **Ubuntu** window, not in PowerShell."),
  ...code([
    "sudo apt-get update",
    "sudo apt-get install -y curl ca-certificates",
    "curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -",
    "sudo apt-get install -y nodejs",
    "node -v        # should print v22.x.x",
    "npm -v",
  ]),
  P("The NodeSource script adds the official Node.js package source for Ubuntu. Alternatively, install Node.js 22 with nvm (https://github.com/nvm-sh/nvm). Ubuntu's own `nodejs` package is version 18, which also works but prints engine warnings during setup."),
  H2("4.3 Copy the package into the Linux home folder"),
  P("Keep the project inside Ubuntu's own file system (the folder `~`, i.e. `/home/<your Linux user>`), **not** under `/mnt/c/...`. The Windows drive is slow from Linux, and large files written there from WSL can be cut short, which breaks `npm`."),
  ...code([
    "# replace <WindowsUser> with your Windows user name; adjust if the ZIP is elsewhere",
    "cp /mnt/c/Users/<WindowsUser>/Downloads/Major_Project_Demo_Package.zip ~/",
    "cd ~",
    "python3 -m zipfile -e Major_Project_Demo_Package.zip .",
    "cd ~/credential-zkp-project",
    "ls",
  ]),
  P("`python3 -m zipfile -e` is used because Ubuntu does not install `unzip` by default (`sudo apt-get install -y unzip` also works). The Linux home folder is visible from Windows Explorer at `\\\\wsl$\\Ubuntu\\home\\<your Linux user>`."),
  H2("4.4 On a Linux computer"),
  P("Install Node.js 22 as in Section 4.2 (or with your distribution's package manager), copy the ZIP anywhere in your home folder, and extract it with `python3 -m zipfile -e Major_Project_Demo_Package.zip .` or `unzip`. Then continue with Section 5."),
];

const s5 = [
  H1("5. One-time setup", { newPage: true }),
  P("From the project folder:"),
  ...code(["cd ~/credential-zkp-project", "bash demo/setup.sh"]),
  P("The script does four things and stops with a clear message if any of them fails:"),
  numbered("Checks that Node.js 18 or later is installed.", "s5"),
  numbered("Runs `npm ci` in `ethereum/` to install Hardhat 2.29 and ethers 6.17 exactly as pinned in `package-lock.json` (needs internet; 10 seconds to 3 minutes depending on the connection).", "s5"),
  numbered("Marks the scripts and bundled binaries as executable (ZIP files do not keep this permission).", "s5"),
  numbered("Runs the bundled issuer once as a self-check, to confirm the binaries work on this computer.", "s5"),
  P("Expected ending:", { before: 120 }),
  ...code(["== Checking the prover binaries", "OK: /home/<user>/credential-zkp-project/demo/bin/linux-x86_64", "", "== Setup complete", "Start the demonstration with:   bash demo/start_demo.sh"]),
  P("Lines beginning with `npm WARN` (deprecated packages, or `EBADENGINE` on Node 18) are warnings from third-party packages and can be ignored. Run setup again at any time; it is safe to repeat."),
];

const s6 = [
  H1("6. Running the demonstration", { newPage: true }),
  H2("6.1 Start"),
  ...code(["cd ~/credential-zkp-project", "bash demo/start_demo.sh"]),
  P("The script starts the local Ethereum chain on 127.0.0.1:8545, waits until it answers, starts the adapter and web app on 127.0.0.1:8787, waits again, and opens the browser. Both run in the background, so the Ubuntu window can be closed or reused. Expected output:"),
  ...code([
    "Starting the local Ethereum chain (Hardhat) on 127.0.0.1:8545 ...",
    "Chain is up.",
    "Starting the demonstration app on http://127.0.0.1:8787 ...",
    "",
    "================================================================",
    "  Demo running:  http://127.0.0.1:8787",
    "  Stop with:     bash demo/stop_demo.sh",
    "================================================================",
  ]),
  P("If the browser does not open by itself, open **http://127.0.0.1:8787** in any browser on the laptop (WSL2 forwards local ports to Windows). `bash demo/start_demo.sh --no-chain` starts only the web app, without Ethereum; verification then uses the issuer's root file, and the page says so."),
  H2("6.2 Suggested demonstration sequence (about 5 minutes)"),
  P("Use the four pages in the left-hand menu in this order."),
  H3("Step 1. Dashboard"),
  image(SHOT("01_dashboard.png"), 6.2, { alt: "Dashboard page" }),
  caption("Figure 1. Dashboard after a complete run: adapter, binaries, chain and contract status, batch, latest proof."),
  P("Explain the flow in the HOW IT WORKS strip: credential, Merkle commitment, Ethereum-anchored root, off-chain proof generation, off-chain verification. On a fresh start, the chain shows *Running* but the contract shows *Not deployed*, and the batch and proof cards are empty."),
  H3("Step 2. Credential & Batch"),
  image(SHOT("02_credential_batch.png"), 6.2, { alt: "Credential and Batch page" }),
  caption("Figure 2. Credential & Batch: issue the batch, then deploy the registry and publish the root."),
  numbered("Click **Issue demo batch**. The Rust issuer builds a depth-7 Rescue Merkle tree of 128 credentials with a fixed seed (same root every time) and writes the three demonstration credentials' private witnesses.", "s62"),
  numbered("Click **Deploy registry** and confirm. The CredentialRegistry contract is deployed to the local chain.", "s62"),
  numbered("Click **Publish root to Ethereum** and confirm. The root is stored on-chain (about 45,700 gas on the local chain). *Root on-chain* and *Matches the demo batch: Yes* appear.", "s62"),
  H3("Step 3. ZK Proof"),
  image(SHOT("04_zk_proof_verified.png"), 6.2, { alt: "ZK Proof page after verification", maxHeightIn: 7.2 }),
  caption("Figure 3. ZK Proof: a zero-knowledge proof generated and accepted against the root read from the registry."),
  numbered("Select a demonstration credential and click **Generate ZK Proof**. The prover runs in zk mode; proof size (about 19 KB) and proving time (a few milliseconds) are shown.", "s63"),
  numbered("Click **Verify Proof**. The verifier reads the root from the contract and checks the proof. *Accepted: valid membership proof* and *Root taken from: Ethereum registry* are shown.", "s63"),
  P("Points worth saying: the proof reveals neither which of the 128 credentials was used nor its Merkle path; there is no trusted setup; the verifier needs only the public root. The displayed verifier time includes process start-up; the in-process time is on the Benchmark Results page."),
  H3("Step 4. Benchmark Results"),
  image(SHOT("05b_benchmarks_top.png"), 6.2, { alt: "Benchmark Results page" }),
  caption("Figure 4. Benchmark Results: recorded medians at depth 7 for the original, optimized and optimized-ZK provers."),
  P("This page reads the recorded results in `evaluation/results/`; it does not re-run anything. The default run (20261109T175338Z) is the one reported in the project documentation and the paper. The run selector shows older runs."),
  H2("6.3 Automated self-test (optional, before the evaluation)"),
  P("With the demo running, in a second Ubuntu window (or the same one):"),
  ...code(["cd ~/credential-zkp-project", "node demo/selftest.mjs"]),
  P("It performs the whole flow through the adapter's API (issue, deploy, publish, prove, verify, read benchmarks). Expected:"),
  ...code([
    "PASS  app responds",
    "PASS  prover binaries found",
    "      chain: running",
    "PASS  issue demo batch (128 credentials)  - root limb0 320853924902...",
    "PASS  deploy CredentialRegistry  - 0x5FbDB2315678afecb367f032d93F642f64180aa3",
    "PASS  publish root on-chain  - gas 45720",
    "PASS  generate zero-knowledge proof  - 19527 bytes, 3.3 ms",
    "PASS  verify proof  - root from: Ethereum registry",
    "PASS  benchmark results readable  - default run 20261109T175338Z",
    "",
    "ALL CHECKS PASSED - the demo is ready.",
  ]),
  P("Proof size varies by a few hundred bytes and proving time by machine; everything else should match. The self-test leaves the app in the completed state, which is convenient for a quick showing; restart (Section 8) for a clean walkthrough."),
];

const s7 = [
  H1("7. Command-line demonstration (optional)"),
  P("The same programs can be run directly, which shows that the web app is only a front end. In the project folder:"),
  ...code([
    "B=demo/bin/linux-x86_64",
    "mkdir -p ~/cli && cd ~/cli",
    "",
    "# 1. Issuer: a depth-7 batch (128 credentials); holder 42 receives a private witness",
    "~/credential-zkp-project/$B/issuer 7 42 --seed 1 --output batch",
    "cat batch/root.json",
    "",
    "# 2. Holder: zero-knowledge proof of membership",
    "~/credential-zkp-project/$B/prover-verifier prove --witness batch/witness_42.json \\",
    "      --mode zk --proof-out p.proof",
    "",
    "# 3. Verifier: needs only the proof, the depth and the public root",
    "L0=$(python3 -c 'import json;print(json.load(open(\"batch/root.json\"))[\"root_limb0\"])')",
    "L1=$(python3 -c 'import json;print(json.load(open(\"batch/root.json\"))[\"root_limb1\"])')",
    "~/credential-zkp-project/$B/prover-verifier verify --proof p.proof --mode zk \\",
    "      --depth 7 --root-limb0 $L0 --root-limb1 $L1",
    "",
    "# 4. Negative case: the same proof against a different root is rejected",
    "~/credential-zkp-project/$B/prover-verifier verify --proof p.proof --mode zk \\",
    "      --depth 7 --root-limb0 1 --root-limb1 $L1",
  ]),
  P("Output recorded on the test machine (abridged):"),
  ...code([
    "{\"mode\":\"zk\",...,\"proof_size_bytes\":18945,\"prove_ns\":3724232,\"tree_depth\":7}",
    "{\"mode\":\"zk\",...,\"reason\":null,...,\"tree_depth\":7,\"verified\":true}",
    "{\"mode\":\"zk\",...,\"reason\":\"malformed proof: query count disagrees with the transcript\",",
    "  \"root_limb0\":\"1\",...,\"verified\":false}",
  ]),
  P("The root is a pair of 128-bit field elements (limbs). The rejection reason in step 4 arises because the public root is bound into the Fiat-Shamir transcript, so a different root yields different query positions. Other modes (`baseline`, `optimized`) can be passed to `--mode`; only `zk` hides the witness."),
];

const s8 = [
  H1("8. Stopping and restarting"),
  ...code(["cd ~/credential-zkp-project", "bash demo/stop_demo.sh"]),
  P("This stops the web app and the local chain (both process groups). The local chain keeps nothing: after the next start the contract must be deployed and the root published again. The issued batch and proofs in `frontend/.demo-data/` are kept. To start completely fresh, delete that folder before starting:"),
  ...code(["bash demo/stop_demo.sh", "rm -rf frontend/.demo-data", "bash demo/start_demo.sh"]),
  P("Closing the Ubuntu window does not stop the demo. Shutting down WSL (`wsl --shutdown` in PowerShell) or restarting Windows stops everything."),
];

const s9 = [
  H1("9. Ports, environment variables and logs"),
  table(["Name", "Default", "Meaning"], [
    ["Port 8787", "127.0.0.1 only", "Web app and adapter API. Fixed in `demo/start_demo.sh`"],
    ["Port 8545", "127.0.0.1 only", "Local Hardhat chain (JSON-RPC), chain id 31337"],
    ["`PV_BIN_DIR`", "set by `start_demo.sh`", "Folder holding `issuer` and `prover-verifier`. `setup.sh` records the choice in `demo/.bin-dir`"],
    ["`CARGO_TARGET_DIR`", "not set", "Used by the adapter only when `PV_BIN_DIR` is not set: binaries are taken from `$CARGO_TARGET_DIR/release`, else `target/release`"],
    ["`ADAPTER_PORT`", "8787", "Adapter port when the adapter is started by hand (`node frontend/server/index.cjs`). Do not change it when using `start_demo.sh`"],
    ["`DEMO_URL`", "http://127.0.0.1:8787", "Address used by `demo/selftest.mjs`"],
    ["`ROOT_FILE`, `ROOT_LIMB0`, `ROOT_LIMB1`", "set by the adapter", "Inputs of `ethereum/scripts/publishRoot.js` when run by hand"],
  ], [2700, 2000, 4938]),
  spacer(),
  P("No `.env` file, API key, RPC provider or private key is required. Logs are written to `demo/logs/adapter.log` and `demo/logs/hardhat.log`. The Hardhat log lists the local test accounts and their keys; these are Hardhat's publicly documented development accounts and must never be used on a real network."),
];

const s10 = [
  H1("10. Optional: building and measuring from source", { newPage: true }),
  P("None of this is needed for the demonstration. It shows how the bundled artefacts were produced and how the results can be reproduced. Under WSL, keep the project in the Linux home folder."),
  H2("10.1 Build the Rust binaries"),
  ...code([
    "sudo apt-get install -y build-essential",
    "curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh",
    "# close and reopen the terminal, then:",
    "cd ~/credential-zkp-project",
    "cargo build --release -p prover-verifier -p issuer   # a few minutes",
    "bash demo/setup.sh --build-from-source   # demo now uses target/release",
  ]),
  P("The bundled binaries were built from this source with Rust 1.97.1 for the target `x86_64-unknown-linux-musl` (statically linked, so they run on any x86-64 Linux). The project does not build natively on Windows: a source file is named `aux.rs`, a reserved file name on Windows."),
  H2("10.2 Re-run the measurements and the end-to-end test"),
  ...code([
    "python3 evaluation/run_benchmarks.py --quick   # smoke test, about 1 minute",
    "python3 evaluation/run_benchmarks.py           # full run, about 10 minutes",
    "bash evaluation/run_e2e.sh 7                   # full protocol + negative cases",
  ]),
  P("New runs are written to a new time-stamped folder under `evaluation/results/` and appear in the run selector of the Benchmark Results page. The recorded run used in the report and paper is never overwritten. Timings depend on the computer; the recorded run was measured on an Intel Core i5-8250U under WSL2."),
  H2("10.3 Rebuild the web app"),
  ...code(["cd ~/credential-zkp-project/frontend", "npm ci", "npm run build      # writes frontend/dist"]),
  H2("10.4 Contract tests"),
  ...code(["cd ~/credential-zkp-project/ethereum", "npx hardhat test"]),
];

const s11 = [
  H1("11. Troubleshooting", { newPage: true }),
  table(["Symptom", "Cause", "Fix"], [
    ["`wsl --install` fails, or error 0x80370102", "Virtualization disabled, or Windows too old", "Enable VT-x/AMD-V in BIOS; install Windows updates (build 19041+)"],
    ["`SETUP FAILED: Node.js is not installed`", "Node.js missing inside Ubuntu", "Section 4.2. Node.js installed on Windows does not count; it must be installed in Ubuntu"],
    ["`npm ci failed in ethereum/`", "No internet, proxy, or a damaged download", "Check the connection and run `bash demo/setup.sh` again. Behind a proxy: `npm config set proxy http://host:port`"],
    ["npm errors such as `EBADF`, `ENOENT` or truncated files", "Project extracted under `/mnt/c`", "Extract into the Linux home folder (Section 4.3)"],
    ["`the bundled binaries do not run on this computer`", "Not x86-64 Linux (Mac, ARM)", "`bash demo/setup.sh --build-from-source` (needs Rust)"],
    ["`Permission denied` running a script", "ZIP did not keep the executable bit", "Always start scripts with `bash demo/...`; setup restores the bits"],
    ["`Something is already listening on port 8787`", "An earlier demo is still running", "`bash demo/stop_demo.sh`, then start again"],
    ["`The chain did not start`", "Port 8545 used by another program, or Hardhat missing", "Read `demo/logs/hardhat.log`; run setup again; stop other blockchain tools"],
    ["Browser shows \"This site can't be reached\"", "App not started, or Windows cannot see WSL ports", "Check `demo/logs/adapter.log`; try http://localhost:8787; run `wsl --shutdown` in PowerShell and start again"],
    ["Verification shows \"Root taken from: issuer root file\"", "Registry not deployed or root not published", "Deploy registry and Publish root (Section 6.2, step 2)"],
    ["Proof generation says \"Issue the demo batch first\"", "Batch not issued since the data folder was cleared", "Credential & Batch, Issue demo batch"],
    ["\"Another operation is still running\"", "A previous action has not finished", "Wait a few seconds and try again"],
    ["Everything seems stuck", "WSL in a bad state", "PowerShell: `wsl --shutdown`; reopen Ubuntu; `bash demo/start_demo.sh`"],
  ], [3000, 2700, 3938], { size: 19 }),
];

const s12 = [
  H1("12. Checklist for the evaluation day"),
  table(["When", "Check"], [
    ["Day before", "WSL, Ubuntu and Node.js installed; package extracted in `~`; `bash demo/setup.sh` succeeded (internet needed)"],
    ["Day before", "`bash demo/start_demo.sh`, then `node demo/selftest.mjs` shows ALL CHECKS PASSED; then `bash demo/stop_demo.sh`"],
    ["Before presenting", "Laptop on mains power; sleep disabled; browser zoom 90-100%; other heavy programs closed"],
    ["Before presenting", "`bash demo/stop_demo.sh`, `rm -rf frontend/.demo-data`, `bash demo/start_demo.sh` for a clean walkthrough"],
    ["Fallback", "Screenshots in this guide and in the report; the recorded benchmark results do not need the chain"],
  ], [2200, 7438]),
  H2("Tested configuration"),
  P("The package in this folder was tested by extracting it into an empty folder and running `setup.sh`, `start_demo.sh`, `selftest.mjs` (all checks passed) and `stop_demo.sh` on: Windows 10 Home 22H2 (build 19045), WSL2 kernel 6.18, Ubuntu 24.04.1 LTS, Node.js 18.19.1, Intel Core i5-8250U, 8 GB RAM. The command-line sequence of Section 7 was run on the same system. Node.js 22, native Linux and macOS were not tested; they are expected to work as described, but have not been verified."),
];

const doc = new Document({
  creator: "Project team",
  title: "Laptop Setup and Execution Guide",
  description: "Setup and execution guide for the ZK-STARK credential verification demonstration",
  styles: {
    default: { document: { run: { font: "Calibri", size: 22 } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { font: "Calibri", size: 32, bold: true, color: C.COLOR.accent },
        paragraph: { spacing: { before: 240, after: 160 }, keepNext: true, outlineLevel: 0,
          border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: "8EAADB", space: 4 } } } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { font: "Calibri", size: 26, bold: true, color: C.COLOR.accent },
        paragraph: { spacing: { before: 240, after: 100 }, keepNext: true, outlineLevel: 1 } },
      { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { font: "Calibri", size: 23, bold: true, color: "404040" },
        paragraph: { spacing: { before: 180, after: 80 }, keepNext: true, outlineLevel: 2 } },
      { id: "Caption", name: "Caption", basedOn: "Normal", run: { font: "Calibri", size: 19, italics: true, color: C.COLOR.muted },
        paragraph: { spacing: { after: 200 } } },
    ],
  },
  numbering: C.numberingConfig(["s41", "s5", "s62", "s63"]),
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } },
    headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: "Laptop Setup and Execution Guide", size: 17, color: C.COLOR.muted })] })] }) },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: ["Page ", PageNumber.CURRENT, " of ", PageNumber.TOTAL_PAGES], size: 18, color: C.COLOR.muted })] })] }) },
    children: [...titlePage, ...toc, ...s1, ...s2, ...s3, ...s4, ...s5, ...s6, ...s7, ...s8, ...s9, ...s10, ...s11, ...s12].flat(Infinity),
  }],
});

Packer.toBuffer(doc).then((b) => { fs.writeFileSync(OUT, b); console.log("wrote", OUT); });
