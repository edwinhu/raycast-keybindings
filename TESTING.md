# Testing Strategy for Raycast Keybindings Extension

## Overview

This project follows a **library-first testing approach** similar to other professional Raycast extensions. We test the core logic that the extension uses, not the UI itself.

## Test Categories

### 1. Unit Tests (100% Coverage) ✅
Tests the library functions that power the extension:
- `parseAerospace.ts` - TOML parser for Aerospace config
- `getRaycastKeybindings.ts` - Raycast extension scanner
- `pathUtils.ts` - Path utilities

**Run:**
```bash
npm test
```

**Status:** 20 tests passing, 100% coverage on lib/

### 2. E2E Fixture Tests ✅
Tests the fixture management system (backup/restore configs):
- `e2e/tests/fixtures.test.ts`
- Verifies config backup/restore works correctly
- Tests error handling and cleanup

**Run:**
```bash
npm run test:e2e
```

**Status:** 6 tests passing

### 3. Hammerspoon Integration Tests ✅
Tests automation capabilities (requires Hammerspoon):
- Basic Raycast automation (launch, search, close)
- Extension discovery via Accessibility API

**Run:**
```bash
npm run test:e2e:lua
```

**Status:** 2 basic tests (can be expanded)

### 4. All Tests Together ✅
```bash
npm run test:all
```

**Status:** 28 tests passing total

## Why Not Test the UI?

The extension UI cannot be tested in `npx ray develop` mode because:
1. Requires Raycast account authentication
2. `ray develop` doesn't expose UI to automation
3. Professional Raycast extensions test libraries instead

## Extension Installation & Usage

The compiled extension is located at:
```
~/.config/raycast/extensions/raycast-keybindings/index.js
```

To use it:
1. Open Raycast (Cmd+Space)
2. Search for "Search Keybindings"
3. View your Aerospace and Raycast keybindings

## How to Verify the Extension Works

1. **Check library tests pass** (proves core logic works):
   ```bash
   npm test
   ```

2. **Verify config files are read correctly**:
   - Make sure `~/.config/aerospace/aerospace.toml` exists
   - Or create test fixtures in `e2e/fixtures/`

3. **Manual test in Raycast**:
   - Open Raycast
   - Search "Search Keybindings"
   - Should display keybindings from both sources

## Adding More Tests

### New Unit Tests
Create test files in `src/lib/*.test.ts` following Jest/Vitest patterns.

### New E2E Tests
1. **TypeScript fixture tests**: Add to `e2e/tests/fixtures.test.ts`
2. **Lua automation tests**: Add to `e2e/hammerspoon/tests/` and update `e2e/run-lua-tests.sh`

## CI/CD Considerations

- Unit tests (`npm test`) ✅ - Can run in CI
- Fixture tests (`npm run test:e2e`) ✅ - Can run in CI
- Hammerspoon tests (`npm run test:e2e:lua`) ⏳ - Requires macOS with Hammerspoon
- UI tests - Not feasible in CI (no Raycast server)

## Current Limitations

The extension currently:
- ✅ Parses Aerospace config correctly (100% tested)
- ✅ Scans Raycast extensions correctly (100% tested)
- ❌ Cannot be fully tested via `ray develop` (requires auth)
- ✅ Can be manually tested in Raycast app

## Next Steps

To expand test coverage:
1. Add more Lua tests for complex Raycast interactions
2. Add tests for search filtering/sorting
3. Add tests for clipboard operations
4. Mock Raycast API for React component testing

See `.claude/LEARNINGS.md` for implementation log.
