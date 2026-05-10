#!/bin/bash
# Manage Vite version in package.json based on Node.js compatibility.
#
# Usage:
#   ./scripts/pin-vite-version.sh          Detect Node version, downgrade Vite if needed
#   ./scripts/pin-vite-version.sh --reset  Restore package.json to default (latest)

set -e

cd "$(dirname "$0")/.."

# ── Reset mode ──
if [ "$1" = "--reset" ]; then
  sed -i 's|"vite": "[^"]*"|"vite": "latest"|' package.json
  echo "Restored package.json to defaults (vite@latest)."
  echo "Run: npm install && npm run build"
  exit 0
fi

# ── Detect Node ──
NODE_VERSION=$(node -v 2>/dev/null | sed 's/^v//')
if [ -z "$NODE_VERSION" ]; then
  echo "Error: Node.js is not installed."
  echo "Install it with: curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - && sudo apt install -y nodejs"
  exit 1
fi

NODE_MAJOR=$(echo "$NODE_VERSION" | cut -d. -f1)
NODE_MINOR=$(echo "$NODE_VERSION" | cut -d. -f2)

echo "Detected Node.js v$NODE_VERSION"

# Vite 6 requires Node 20.19+ or 22.12+
VITE6_OK=false
if [ "$NODE_MAJOR" -eq 20 ] && [ "$NODE_MINOR" -ge 19 ]; then VITE6_OK=true; fi
if [ "$NODE_MAJOR" -eq 21 ]; then VITE6_OK=true; fi
if [ "$NODE_MAJOR" -eq 22 ] && [ "$NODE_MINOR" -ge 12 ]; then VITE6_OK=true; fi
if [ "$NODE_MAJOR" -ge 23 ]; then VITE6_OK=true; fi

if [ "$VITE6_OK" = true ]; then
  echo "Node supports latest Vite. No changes needed."
else
  if [ "$NODE_MAJOR" -ge 18 ]; then
    sed -i 's|"vite": "[^"]*"|"vite": "~5.4.11"|' package.json
    echo "Node too old for Vite 6. Downgraded to Vite 5 in package.json."
  else
    echo "Error: Node.js 18+ is required (found v$NODE_VERSION)."
    echo "Upgrade with: curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - && sudo apt install -y nodejs"
    exit 1
  fi
fi

echo ""
echo "Now run: npm install && npm run build"
