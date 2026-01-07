# E2E Testing Decisions - Quick Reference

**Date:** 2026-01-07  
**Status:** ✅ Finalized

---

## Overview

This document provides a quick reference for the key decisions made about E2E testing for the Raycast Keybindings extension. For complete details, see [SPEC.md](./SPEC.md).

---

## 5 Key Decisions

### 1. Testing Approach ✅

**Decision:** Real Raycast UI automation via Hammerspoon

**Why:**
- Unit tests already cover logic (100% coverage)
- Need to validate actual user experience
- Raycast extensions require Raycast runtime
- Only way to test complete workflow

**Implementation:**
- Hammerspoon with macOS Accessibility API
- Simulate keyboard events
- Inspect UI elements programmatically
- Test real clipboard operations

---

### 2. Filesystem Dependencies ✅

**Decision:** Isolated test fixtures with backup/restore pattern

**Why:**
- Cannot mock filesystem for real Raycast
- Must not corrupt user's real configs
- Need predictable test data

**Implementation:**
```bash
# Before tests
cp ~/.config/aerospace/aerospace.toml ~/.config/aerospace/aerospace.toml.e2e-backup
cp e2e/fixtures/aerospace-test.toml ~/.config/aerospace/aerospace.toml

# After tests
mv ~/.config/aerospace/aerospace.toml.e2e-backup ~/.config/aerospace/aerospace.toml
```

**Safety:**
- Checksum validation
- Automatic restore on failure
- Manual recovery docs

---

### 3. Test Execution Model ✅

**Decision:** Separate script - `npm run test:e2e`

**Why:**
- E2E tests require GUI, permissions, Hammerspoon
- Interrupts user's workspace
- Slower than unit tests (~60s)
- Not CI-friendly

**Package.json:**
```json
{
  "scripts": {
    "test": "jest",                    // Unit tests (CI, development)
    "test:e2e": "./e2e/run-tests.sh", // E2E tests (pre-release only)
    "test:all": "npm run test:unit && npm run test:e2e"
  }
}
```

**When to run:**
- `npm test` → Always (CI, pre-commit)
- `npm run test:e2e` → Pre-release verification
- `npm run test:all` → Before tagging releases

---

### 4. UI Verification Method ✅

**Decision:** Accessibility API element inspection (no screenshots)

**Why:**
- Screenshots are brittle (themes, fonts, sizes)
- Accessibility API provides semantic UI tree
- Can verify presence, count, text content
- No visual diff complexity

**What we verify:**
- ✅ Element existence
- ✅ Text content
- ✅ Item counts
- ✅ Ordering
- ✅ State (loading, error)

**What we DON'T verify:**
- ❌ Pixel-perfect layout
- ❌ Colors/styling
- ❌ Animations

**Example:**
```lua
local list = window:axuielement():elementSearch({role = "AXList"})
local itemCount = #list[1]:attributeValue("AXChildren")
assert(itemCount > 0, "Should have search results")
```

---

### 5. CI/CD Strategy ✅

**Decision:** Local execution only (no CI automation)

**Why:**
- GitHub Actions has no macOS GUI
- Cannot grant Accessibility permissions programmatically
- Cannot simulate keyboard in headless environment
- Unit tests already run in CI

**What this means:**
- GitHub Actions: Run unit tests only
- Pre-release: Developer runs E2E locally
- Release PR: Includes E2E test confirmation
- Manual verification acceptable (low release frequency)

**Alternatives rejected:**
- ❌ Self-hosted macOS runner (expensive)
- ❌ Docker + VNC (unreliable)
- ❌ Cloud macOS CI (overkill)

---

## Test Structure

```
e2e/
├── hammerspoon/
│   ├── init.lua              # Test runner
│   ├── lib/
│   │   ├── raycast.lua       # Automation helpers
│   │   └── assertions.lua    # Test assertions
│   └── tests/
│       ├── launch.test.lua   # Extension launch
│       ├── search.test.lua   # Search functionality
│       ├── list.test.lua     # List rendering
│       └── actions.test.lua  # User actions
├── fixtures/
│   ├── aerospace-test.toml   # Test Aerospace config
│   └── raycast-manifests/    # Mock extensions
└── run-tests.sh              # Test executor
```

---

## Test Coverage

**15+ test cases covering:**
- Launch and discovery
- Search (by key, by command, case-insensitive, no results)
- List rendering (Aerospace, Raycast, sections, empty state)
- User actions (copy, navigation, reload)

**Execution time:** ~60 seconds total

---

## Prerequisites

**macOS System:**
- macOS 10.15+ (Catalina or later)
- Hammerspoon 0.9.100+ installed
- Raycast installed and configured

**Permissions:**
- Hammerspoon → Accessibility (System Preferences → Security & Privacy)

**Installation:**
```bash
brew install hammerspoon
# Grant Accessibility permissions in System Preferences
```

---

## Usage

**Run E2E tests:**
```bash
npm run test:e2e
```

**Run all tests (unit + E2E):**
```bash
npm run test:all
```

**Development workflow:**
```bash
npm test          # Unit tests (fast, during development)
npm run test:e2e  # E2E tests (before release)
```

---

## Risk Mitigation

| Risk | Mitigation |
|------|------------|
| Config backup fails | Checksum validation + manual recovery docs |
| Raycast UI changes | Use semantic accessibility roles, not positions |
| Timing/flakiness | Configurable waits + retry logic + polling |
| Permission denied | Pre-flight check + setup documentation |

---

## Release Process

1. Developer runs `npm run test:all` locally
2. All tests pass (unit + E2E)
3. Create release PR with test confirmation
4. GitHub Actions runs unit tests automatically
5. Reviewer verifies E2E confirmation
6. Merge and tag release

---

## Quick Links

- [Full Specification](./SPEC.md) - Complete E2E test specification
- [Hammerspoon Docs](https://www.hammerspoon.org/docs/) - API reference
- [Accessibility API](https://www.hammerspoon.org/docs/hs.axuielement.html) - UI inspection
- [README](../README.md) - Project overview

---

## Implementation Status

- ✅ Requirements clarified
- ✅ All decisions finalized
- ✅ Specification complete
- ⏳ Ready to begin Phase 1 (Setup)

**Next step:** Install Hammerspoon and create directory structure
