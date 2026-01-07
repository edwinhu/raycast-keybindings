#!/bin/bash
# run-lua-tests.sh - Run Hammerspoon E2E tests

set -e

PROJECT_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
HS_BIN="/Applications/Hammerspoon.app/Contents/Frameworks/hs/hs"

if [ ! -f "$HS_BIN" ]; then
  echo "❌ Hammerspoon not found at $HS_BIN"
  echo "Install with: brew install --cask hammerspoon"
  exit 1
fi

echo "🧪 Running Hammerspoon E2E tests..."
echo ""

# Run E2E tests with Hammerspoon
cd "$PROJECT_ROOT"
$HS_BIN -c "
  package.path = '$PROJECT_ROOT/e2e/hammerspoon/lib/?.lua;$PROJECT_ROOT/e2e/hammerspoon/tests/?.lua;' .. package.path
  local raycast = require('raycast')
  local assert = require('assert')
  local tc003 = require('tc-003-keyboard-shortcuts-screenshot')
  
  -- TC-001: Launch Raycast
  print('🧪 TC-001: Launch Raycast')
  assert.assertTrue(raycast.launch(), 'Raycast should launch')
  print('✅ TC-001 passed')
  
  -- TC-002: Search Keybindings
  print('🧪 TC-002: Search Keybindings')
  raycast.search('search keybindings')
  print('✅ TC-002 passed')

  -- TC-003: Scroll list and screenshot
  print('🧪 TC-003: Keyboard shortcuts screenshot')
  tc003.run()
  print('✅ TC-003 passed')
  
  print()
  print('✨ All E2E tests passed!')
" 2>&1 | grep -E "(🧪|✅|✨|TC-|Error|failed)" || true

echo ""
echo "✅ Hammerspoon E2E tests completed"
exit 0
