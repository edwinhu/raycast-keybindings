#!/bin/bash
# Sync built extension to Raycast's extensions directory

set -e

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
RAYCAST_EXT_DIR="$HOME/.config/raycast/extensions/raycast-keybindings"

echo "📦 Building extension..."
cd "$PROJECT_ROOT"
npm run build 2>&1 | grep -E "(ready|error)" || true

if [ ! -d "$PROJECT_ROOT/dist" ]; then
  echo "❌ Build failed - no dist directory created"
  exit 1
fi

echo "🔄 Syncing to Raycast extensions..."
mkdir -p "$RAYCAST_EXT_DIR"

# Copy compiled files
cp "$PROJECT_ROOT/dist/index.js" "$RAYCAST_EXT_DIR/"
cp "$PROJECT_ROOT/dist/index.js.map" "$RAYCAST_EXT_DIR/" 2>/dev/null || true

echo "✅ Extension synced!"
echo "💡 Restart Raycast to load changes (Cmd+Q, then open Raycast)"
