PRIVACY-PRESERVING CREDENTIAL VERIFICATION WITH ZK-STARKS - DEMONSTRATION PACKAGE
=================================================================================

The full illustrated guide is Laptop_Setup_and_Execution_Guide.docx. This file is the
short version.

WHAT THIS PACKAGE CONTAINS
  credential-zkp-project/          the complete project (source code + demo)
    merkle-core/ issuer/ prover-verifier/   Rust source (STARK prover/verifier, issuer)
    demo/bin/linux-x86_64/         ready-to-run prover binaries (static Linux x86-64,
                                   no Rust needed)
    ethereum/                      Solidity contract, Hardhat config, compiled artifacts
    frontend/                      web app: prebuilt site (dist/) + local server (server/)
    evaluation/                    benchmark results, fixtures and scripts
    docs/                          technical documentation
    demo/                          setup / start / stop / self-test scripts

NOT INCLUDED (downloaded or created on the laptop)
  ethereum/node_modules   - installed by demo/setup.sh with npm (internet needed once)
  target/                 - Rust build output; only needed with --build-from-source
  frontend/node_modules   - only needed to rebuild the web app (not for the demo)
  No private keys, wallets or passwords. The local chain uses Hardhat's public test accounts.

REQUIREMENTS
  Windows 10 (version 2004 or later) or Windows 11 with WSL2 + Ubuntu, or a Linux PC
  (x86-64). 8 GB RAM, 3 GB free disk. Node.js 20 or 22 LTS (18 works with a warning).
  Internet access for the one-time setup. A web browser.
  macOS or ARM computers: install Rust and use  bash demo/setup.sh --build-from-source

QUICK START (Windows with WSL2 Ubuntu; on Linux skip step 1 and the /mnt/c paths)
  1. In PowerShell (as administrator), once:   wsl --install -d Ubuntu     then restart.
  2. Open "Ubuntu" and install Node.js 22:
        curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
        sudo apt-get install -y nodejs
  3. Copy the ZIP into the Linux home and extract it THERE (not under /mnt/c - the Windows
     drive is slow and can corrupt large files for npm):
        cp /mnt/c/Users/<you>/Downloads/Major_Project_Demo_Package.zip ~/
        cd ~ && python3 -m zipfile -e Major_Project_Demo_Package.zip .
        cd ~/credential-zkp-project
  4. One-time setup (about 1-3 minutes):     bash demo/setup.sh
  5. Start the demo:                          bash demo/start_demo.sh
     The browser opens http://127.0.0.1:8787 (open it by hand if it does not).
  6. Optional automatic check:                node demo/selftest.mjs
  7. Stop everything:                         bash demo/stop_demo.sh

DEMO FLOW IN THE BROWSER
  Credential & Batch : Issue demo batch -> Deploy registry -> Publish root
  ZK Proof           : choose a credential -> Generate proof -> Verify proof
  Benchmarks         : measured results of the three implementations
  Dashboard          : overall status

TROUBLESHOOTING (details in the guide)
  "port 8787 / 8545 in use"   -> bash demo/stop_demo.sh, then start again
  setup: npm ci failed        -> check the internet connection and run setup again
  binaries "do not run"       -> bash demo/setup.sh --build-from-source (needs Rust)
  browser does not open       -> open http://127.0.0.1:8787 manually
  anything stuck under WSL    -> in PowerShell: wsl --shutdown, then reopen Ubuntu
  Logs: demo/logs/adapter.log and demo/logs/hardhat.log
