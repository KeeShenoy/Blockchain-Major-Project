#!/usr/bin/env bash
# Installs the frontend's npm packages. Run once, inside WSL or Linux.
#
# Under WSL, large files written onto the Windows drive (/mnt/c) can be truncated: npm unpacks
# esbuild incompletely, and the built JavaScript bundle is cut off at 512 KiB. In that case the
# packages and the build output live on the Linux filesystem, and node_modules and dist here are
# symbolic links to them. Elsewhere, a normal install is used.
set -euo pipefail
cd "$(dirname "$0")"

if [[ "$(pwd)" == /mnt/* ]]; then
    store="${HOME}/.cache/credential-zkp-frontend"
    mkdir -p "${store}"
    cp package.json "${store}/"
    [[ -f package-lock.json ]] && cp package-lock.json "${store}/"
    (cd "${store}" && npm install --no-audit --no-fund)
    cp "${store}/package-lock.json" .
    rm -rf node_modules
    ln -s "${store}/node_modules" node_modules
    mkdir -p "${store}/dist"
    rm -rf dist
    ln -s "${store}/dist" dist
else
    npm install --no-audit --no-fund
fi
echo "Frontend packages installed."
