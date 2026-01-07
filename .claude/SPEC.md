# E2E Test Specification: Hammerspoon Automation for Raycast Keybindings Extension

**Created:** 2026-01-07  
**Status:** ✅ CLARIFIED - Ready for Implementation  
**Version:** 2.0.0

---

## Executive Summary

This specification defines end-to-end (E2E) testing requirements for the Raycast Keybindings extension using Hammerspoon automation. These tests will validate the complete user workflow from launching Raycast to verifying keybinding search results in the UI.

**Current State:**
- ✅ Unit tests complete (100% coverage, 20 passing tests)
- ✅ Jest + ts-jest configured
- ✅ All library functions tested (`parseAerospace`, `getRaycastKeybindings`, `pathUtils`)

**Clarified Decisions:**
- ✅ Testing approach: Real Raycast UI automation via Hammerspoon
- ✅ Filesystem strategy: Isolated test fixtures with backup/restore
- ✅ Execution model: Separate npm script, manual pre-release verification
- ✅ Verification method: Accessibility API element inspection (no screenshots)
- ✅ CI strategy: Local execution only (GitHub Actions not suitable)

---

## 🎯 KEY DECISIONS (CLARIFIED)

### Decision 1: Real UI Automation vs Component Testing
**Question:** Should E2E tests use Hammerspoon to automate the actual Raycast UI, or should they be component integration tests?

**DECISION: Real UI Automation via Hammerspoon**

**Rationale:**
- Unit tests already cover component/library logic (100% coverage)
- E2E tests must validate the actual user experience in Raycast
- Raycast extensions cannot be tested in isolation (they require the Raycast runtime)
- Hammerspoon provides macOS Accessibility API access for reliable UI inspection
- This is the only way to test the complete workflow: launch → search → display → interact

**Implementation:**
- Use Hammerspoon's `hs.axuielement` for UI inspection
- Simulate keyboard events with `hs.eventtap.keyStroke`
- Verify actual Raycast window state and list elements
- Test clipboard operations with real macOS pasteboard

---

### Decision 2: Filesystem Dependencies
**Question:** How should we handle filesystem dependencies (~/.config paths)?

**DECISION: Isolated Test Fixtures with Backup/Restore Pattern**

**Rationale:**
- Cannot mock filesystem in E2E context (Raycast reads actual files)
- User's real configs must not be modified/corrupted
- Tests need predictable, controlled data
- Test fixtures ensure reproducible results

**Implementation:**

**Before Tests:**
```bash
# Backup user's real configs
cp ~/.config/aerospace/aerospace.toml ~/.config/aerospace/aerospace.toml.e2e-backup
# Install test fixtures
cp e2e/fixtures/aerospace-test.toml ~/.config/aerospace/aerospace.toml
```

**After Tests:**
```bash
# Restore original configs
mv ~/.config/aerospace/aerospace.toml.e2e-backup ~/.config/aerospace/aerospace.toml
```

**Safety Measures:**
- Backup with `.e2e-backup` extension to avoid naming conflicts
- Verification checksums before/after tests
- Automatic restore on test failure (trap signals in bash)
- Manual recovery instructions in README

**For Raycast Extensions:**
- Do NOT modify existing extensions directory
- Extension reads from real `~/.config/raycast/extensions/`
- Tests verify against installed extensions (no isolation needed)
- Document minimum required extensions in test README

---

### Decision 3: Test Execution Model
**Question:** Should E2E tests run as part of `npm test` or separately?

**DECISION: Separate Execution - `npm run test:e2e`**

**Rationale:**
- E2E tests require:
  - Hammerspoon installed
  - Accessibility permissions granted
  - macOS GUI environment (no SSH/CI)
  - User workspace focused (interrupts other work)
- Unit tests should remain fast and CI-friendly
- E2E tests are slower (~60s total) and invasive

**Package.json Configuration:**
```json
{
  "scripts": {
    "test": "jest",                          // Unit tests only (default)
    "test:unit": "jest",                     // Alias for clarity
    "test:watch": "jest --watch",            // Development workflow
    "test:coverage": "jest --coverage",      // Coverage reports
    "test:e2e": "./e2e/run-tests.sh",       // E2E tests (separate)
    "test:all": "npm run test:unit && npm run test:e2e"  // Full validation
  }
}
```

**When to Run:**
- `npm test` - Always (CI, pre-commit, development)
- `npm run test:e2e` - Pre-release only (manual verification)
- `npm run test:all` - Before tagging releases

**CI Integration:**
- GitHub Actions: Run unit tests only
- Manual step: Developer runs E2E locally before release
- Document in CONTRIBUTING.md: "E2E tests required for major releases"

---

### Decision 4: Testing Approach
**Question:** What's the testing approach - real Raycast automation vs mocked UI?

**DECISION: Real Raycast Automation (No Mocking)**

**Rationale:**
- Raycast UI is external (cannot be mocked)
- Goal: Validate integration with actual Raycast runtime
- Unit tests already cover mocked scenarios
- E2E tests provide confidence in production behavior

**What Gets Tested:**
1. **Real Raycast Launch:** `Cmd+Space` → Raycast opens
2. **Real Extension Search:** Type "Search Keybindings" → Extension appears
3. **Real Data Loading:** Extension reads from `~/.config/` paths
4. **Real UI Rendering:** Raycast displays List with sections
5. **Real User Actions:** Copy to clipboard, keyboard navigation
6. **Real Error States:** Missing configs trigger empty states

**What Does NOT Get Tested:**
- Raycast internal implementation (out of scope)
- Aerospace window management (separate tool)
- macOS system behaviors (clipboard, accessibility)

**Test Boundaries:**
```
┌─────────────────────────────────────┐
│   Hammerspoon Test Script (Lua)    │  ← Our test code
├─────────────────────────────────────┤
│   Raycast UI (Native macOS)         │  ← Black box (observe only)
├─────────────────────────────────────┤
│   Our Extension (index.tsx)         │  ← System under test
├─────────────────────────────────────┤
│   Config Files (~/.config/)         │  ← Test fixtures
└─────────────────────────────────────┘
```

---

### Decision 5: UI Verification Method
**Question:** How to verify UI rendering without screenshot comparison?

**DECISION: Accessibility API Element Inspection**

**Rationale:**
- Screenshots are brittle (theme changes, fonts, screen size)
- Accessibility API provides semantic UI tree
- Can verify presence, count, and text content of elements
- Aligns with how real accessibility tools work
- No visual diff complexity

**Verification Techniques:**

**1. Element Existence:**
```lua
-- Check if Raycast window exists
local window = hs.window.find("Raycast")
assert(window ~= nil, "Raycast window should be visible")
```

**2. List Item Count:**
```lua
-- Count items in search results
local list = window:axuielement():elementSearch({role = "AXList"})
local itemCount = #list[1]:attributeValue("AXChildren")
assert(itemCount > 0, "Should have search results")
```

**3. Text Content Verification:**
```lua
-- Verify first item contains expected text
local firstItem = list[1]:attributeValue("AXChildren")[1]
local text = firstItem:attributeValue("AXTitle")
assert(string.match(text, "alt%-k"), "First item should contain 'alt-k'")
```

**4. Section Headers:**
```lua
-- Check for "Aerospace" section
local sections = window:axuielement():elementSearch({role = "AXStaticText"})
local hasAerospaceSection = false
for _, section in ipairs(sections) do
    if section:attributeValue("AXValue") == "Aerospace" then
        hasAerospaceSection = true
        break
    end
end
assert(hasAerospaceSection, "Should have Aerospace section header")
```

**5. State Verification:**
```lua
-- Check loading state
local isLoading = window:axuielement():attributeValue("AXLoading")
assert(isLoading == false, "Should not be loading")
```

**What We DON'T Verify:**
- ❌ Pixel-perfect layout
- ❌ Colors or styling
- ❌ Animations
- ❌ Icon rendering

**What We DO Verify:**
- ✅ Correct elements present
- ✅ Correct text content
- ✅ Correct item counts
- ✅ Correct ordering
- ✅ Correct empty/error states

---

## 1. Testing Objectives

### 1.1 Primary Goals

1. **Validate Real-World Integration**
   - Test against actual Aerospace config files (`~/.config/aerospace/aerospace.toml`)
   - Test against actual Raycast extension manifests (`~/.config/raycast/extensions/`)
   - Verify the extension works with user's real configuration

2. **Automate User Workflows**
   - Launch Raycast programmatically
   - Navigate to "Search Keybindings" command
   - Simulate keyboard input for search queries
   - Verify UI responds correctly

3. **UI Verification**
   - Confirm keybindings appear in the list
   - Verify section headers (Aerospace vs Raycast)
   - Check search filtering accuracy
   - Validate empty states and error messages

4. **Action Testing**
   - Test copy-to-clipboard actions
   - Verify keyboard shortcuts work
   - Test list navigation (up/down arrows)
   - Validate Enter key behavior

### 1.2 Non-Goals (Out of Scope)

- ❌ Performance benchmarking
- ❌ Visual regression testing (screenshot comparison)
- ❌ Testing Raycast internals or Aerospace itself
- ❌ Cross-platform testing (macOS only)

---

## 2. Technical Architecture

### 2.1 Technology Stack

**Testing Framework:**
- **Hammerspoon** - Lua-based macOS automation tool
  - Accessibility API access for UI inspection
  - Keyboard event simulation
  - Application launching and control
  - Window management

**Test Runner Options:**
```
Option A: Hammerspoon + Lua test framework (busted)
Option B: Hammerspoon + Node.js wrapper (hs-automation npm package)
Option C: Pure Hammerspoon scripts with custom test harness
```

**Recommendation:** Option C (Pure Hammerspoon) for simplicity and direct control.

### 2.2 Directory Structure

```
raycast-keybindings/
├── e2e/
│   ├── hammerspoon/
│   │   ├── init.lua              # Main test entry point
│   │   ├── lib/
│   │   │   ├── raycast.lua       # Raycast automation helpers
│   │   │   ├── assertions.lua    # Custom assertion library
│   │   │   └── fixtures.lua      # Test data setup
│   │   ├── tests/
│   │   │   ├── launch.test.lua   # Test: Launch and find extension
│   │   │   ├── search.test.lua   # Test: Search functionality
│   │   │   ├── list.test.lua     # Test: List rendering
│   │   │   └── actions.test.lua  # Test: User actions
│   │   └── README.md             # E2E test documentation
│   ├── fixtures/
│   │   ├── aerospace-test.toml   # Test Aerospace config
│   │   └── raycast-manifests/    # Mock Raycast extensions
│   └── run-tests.sh              # Test execution script
├── src/ (existing)
└── package.json
```

### 2.3 Dependencies

**macOS System Requirements:**
- macOS 10.15+ (Catalina or later)
- Raycast installed and configured
- Hammerspoon 0.9.100+ installed

**Accessibility Permissions:**
- Hammerspoon must have Accessibility permissions in System Preferences
- Required for UI inspection and keyboard simulation

---

## 3. Test Scenarios

### 3.1 Test Suite 1: Launch & Discovery

**File:** `e2e/hammerspoon/tests/launch.test.lua`

#### TC-001: Launch Raycast and Find Extension
```lua
-- Objective: Verify Raycast launches and extension is discoverable
-- Steps:
1. Press Cmd+Space to open Raycast
2. Wait for Raycast window to appear
3. Type "Search Keybindings"
4. Verify extension appears in results
5. Press Enter to launch extension
6. Wait for extension window to load

-- Expected:
- Raycast window opens within 2 seconds
- Extension appears in search results
- Extension window displays "Search Keybindings" title
```

#### TC-002: Handle Extension Not Found
```lua
-- Objective: Verify error handling when extension isn't installed
-- Steps:
1. Temporarily rename extension directory
2. Open Raycast
3. Search for "Search Keybindings"
4. Verify appropriate "not found" message

-- Expected:
- Graceful error message or empty results
- No crashes
```

### 3.2 Test Suite 2: Search Functionality

**File:** `e2e/hammerspoon/tests/search.test.lua`

#### TC-010: Search by Keybinding
```lua
-- Objective: Verify search filters by key combination
-- Preconditions:
- Aerospace config has keybinding "alt-k → focus up"
- Extension is open

-- Steps:
1. Type "alt-k" in search bar
2. Wait 500ms for filtering

-- Expected:
- List shows only keybindings containing "alt-k"
- Count >= 1 item
- First item matches "alt-k → focus up"
```

#### TC-011: Search by Command Name
```lua
-- Objective: Verify search filters by command
-- Steps:
1. Type "focus" in search bar
2. Wait 500ms

-- Expected:
- List shows keybindings with "focus" in command name
- Results include both Aerospace and Raycast sources
```

#### TC-012: Search with No Results
```lua
-- Objective: Verify empty state
-- Steps:
1. Type "zzzznonexistent"
2. Wait 500ms

-- Expected:
- Empty state view displays
- Message: "No results found" or similar
```

#### TC-013: Case-Insensitive Search
```lua
-- Objective: Verify search is case-insensitive
-- Steps:
1. Type "FOCUS"
2. Verify results match "focus"
3. Clear search
4. Type "FoCuS"
5. Verify same results appear

-- Expected:
- Case variations produce identical results
```

### 3.3 Test Suite 3: List Rendering

**File:** `e2e/hammerspoon/tests/list.test.lua`

#### TC-020: Display Aerospace Keybindings
```lua
-- Objective: Verify Aerospace bindings appear in list
-- Preconditions:
- ~/.config/aerospace/aerospace.toml exists
- Contains at least 3 keybindings

-- Steps:
1. Open extension
2. Wait for data to load (max 3 seconds)
3. Inspect list items

-- Expected:
- "Aerospace" section header visible
- >= 3 items in Aerospace section
- Each item shows: key → command
```

#### TC-021: Display Raycast Keybindings
```lua
-- Objective: Verify Raycast bindings appear in list
-- Preconditions:
- ~/.config/raycast/extensions/ has >= 1 extension

-- Steps:
1. Open extension
2. Wait for data to load
3. Scroll to Raycast section

-- Expected:
- "Raycast" section header visible
- >= 1 item in Raycast section
- Items show command titles
```

#### TC-022: Section Ordering
```lua
-- Objective: Verify sections appear in correct order
-- Steps:
1. Open extension
2. Inspect section order

-- Expected:
- Aerospace section appears first
- Raycast section appears second
- Sections are visually separated
```

#### TC-023: Empty Configuration
```lua
-- Objective: Verify behavior with no configs
-- Preconditions:
- Move aerospace.toml to backup location
- Move extensions directory to backup

-- Steps:
1. Open extension
2. Wait for loading to complete

-- Expected:
- Empty state view displays
- Message: "No keybindings found"
- Suggestion to check config files
```

### 3.4 Test Suite 4: User Actions

**File:** `e2e/hammerspoon/tests/actions.test.lua`

#### TC-030: Copy Full Keybinding
```lua
-- Objective: Verify copy action works
-- Steps:
1. Open extension
2. Select first Aerospace item (arrow down)
3. Press Enter to open actions
4. Select "Copy Keybinding"
5. Read clipboard content

-- Expected:
- Clipboard contains: "alt-k → focus up"
- Toast notification appears
```

#### TC-031: Copy Key Only
```lua
-- Objective: Verify copy key action
-- Steps:
1. Select Aerospace item
2. Press Cmd+K for actions
3. Select "Copy Key"
4. Read clipboard

-- Expected:
- Clipboard contains: "alt-k"
```

#### TC-032: Copy Command Only
```lua
-- Objective: Verify copy command action
-- Steps:
1. Select Aerospace item
2. Press Cmd+K
3. Select "Copy Command"
4. Read clipboard

-- Expected:
- Clipboard contains: "focus up"
```

#### TC-033: Navigate with Arrow Keys
```lua
-- Objective: Verify keyboard navigation
-- Steps:
1. Open extension
2. Press Down arrow 3 times
3. Verify 3rd item is selected
4. Press Up arrow 1 time
5. Verify 2nd item is selected

-- Expected:
- Selection moves correctly
- Selected item is highlighted
```

#### TC-034: Reload Keybindings
```lua
-- Objective: Verify reload action
-- Steps:
1. Open extension
2. Modify aerospace.toml (add new binding)
3. Press Cmd+R (reload)
4. Wait for refresh

-- Expected:
- New binding appears in list
- No errors occur
```

---

## 4. Test Data & Fixtures

### 4.1 Mock Aerospace Configuration

**File:** `e2e/fixtures/aerospace-test.toml`

```toml
[mode.main.binding]
alt-k = "focus up"
alt-j = "focus down"
alt-h = "focus left"
alt-l = "focus right"
cmd-1 = "workspace 1"
cmd-2 = "workspace 2"
cmd-shift-1 = "move-node-to-workspace 1"
cmd-shift-2 = "move-node-to-workspace 2"
```

### 4.2 Mock Raycast Extension

**File:** `e2e/fixtures/raycast-manifests/test-extension/manifest.json`

```json
{
  "name": "test-extension",
  "title": "Test Extension",
  "description": "Mock extension for E2E testing",
  "commands": [
    {
      "name": "test-command-1",
      "title": "Test Command 1",
      "description": "First test command"
    },
    {
      "name": "test-command-2",
      "title": "Test Command 2",
      "description": "Second test command"
    }
  ]
}
```

### 4.3 Test Setup Script

Before each test suite, copy fixtures to actual config locations:
```bash
cp e2e/fixtures/aerospace-test.toml ~/.config/aerospace/aerospace.toml.backup
cp -r e2e/fixtures/raycast-manifests ~/.config/raycast/extensions/e2e-test
```

After tests, restore original configs:
```bash
mv ~/.config/aerospace/aerospace.toml.backup ~/.config/aerospace/aerospace.toml
rm -rf ~/.config/raycast/extensions/e2e-test
```

---

## 5. Hammerspoon Implementation Details

### 5.1 Core Helper Functions

**File:** `e2e/hammerspoon/lib/raycast.lua`

```lua
-- Launch Raycast and wait for window
function launchRaycast()
    hs.eventtap.keyStroke({"cmd"}, "space")
    return waitForWindow("Raycast", 3) -- 3 second timeout
end

-- Type text into Raycast search
function typeInRaycast(text)
    hs.eventtap.keyStrokes(text)
    hs.timer.usleep(500000) -- 500ms delay
end

-- Wait for window by name
function waitForWindow(appName, timeout)
    local startTime = hs.timer.secondsSinceEpoch()
    while hs.timer.secondsSinceEpoch() - startTime < timeout do
        local window = hs.window.find(appName)
        if window then
            return window
        end
        hs.timer.usleep(100000) -- 100ms
    end
    return nil
end

-- Get accessibility element by role
function getElementByRole(window, role)
    local ui = hs.axuielement.windowElement(window)
    return ui:elementSearch(function(msg, results, count)
        for _, element in ipairs(results) do
            if element.AXRole == role then
                return element
            end
        end
    end)
end

-- Count list items in Raycast
function countListItems()
    local window = hs.window.frontmostWindow()
    local list = getElementByRole(window, "AXList")
    if list then
        return #list.AXChildren
    end
    return 0
end

-- Get clipboard content
function getClipboard()
    return hs.pasteboard.getContents()
end
```

### 5.2 Assertion Library

**File:** `e2e/hammerspoon/lib/assertions.lua`

```lua
local M = {}

function M.assertEquals(actual, expected, message)
    if actual ~= expected then
        error(string.format(
            "Assertion failed: %s\nExpected: %s\nActual: %s",
            message or "values not equal",
            tostring(expected),
            tostring(actual)
        ))
    end
    return true
end

function M.assertTrue(condition, message)
    if not condition then
        error("Assertion failed: " .. (message or "condition is false"))
    end
    return true
end

function M.assertContains(text, substring, message)
    if not string.find(text, substring, 1, true) then
        error(string.format(
            "Assertion failed: %s\n'%s' does not contain '%s'",
            message or "string not found",
            text,
            substring
        ))
    end
    return true
end

function M.assertGreaterThan(actual, minimum, message)
    if actual <= minimum then
        error(string.format(
            "Assertion failed: %s\n%s is not greater than %s",
            message or "value too small",
            tostring(actual),
            tostring(minimum)
        ))
    end
    return true
end

return M
```

### 5.3 Test Runner

**File:** `e2e/hammerspoon/init.lua`

```lua
-- Load libraries
local raycast = require("lib.raycast")
local assert = require("lib.assertions")

-- Test results
local results = {
    passed = 0,
    failed = 0,
    errors = {}
}

-- Run a test function
function runTest(name, testFn)
    print(string.format("Running: %s", name))
    local success, err = pcall(testFn)
    
    if success then
        results.passed = results.passed + 1
        print("  ✓ PASS")
    else
        results.failed = results.failed + 1
        table.insert(results.errors, {name = name, error = err})
        print(string.format("  ✗ FAIL: %s", err))
    end
end

-- Load test files
require("tests.launch.test")
require("tests.search.test")
require("tests.list.test")
require("tests.actions.test")

-- Print summary
print("\n" .. string.rep("=", 50))
print(string.format("Tests: %d passed, %d failed", results.passed, results.failed))
if results.failed > 0 then
    print("\nFailures:")
    for _, err in ipairs(results.errors) do
        print(string.format("  - %s: %s", err.name, err.error))
    end
end
```

---

## 6. Execution & CI Integration

### 6.1 Manual Execution

```bash
# Run E2E tests manually
cd ~/projects/raycast-keybindings/e2e
./run-tests.sh
```

**Script:** `e2e/run-tests.sh`

```bash
#!/bin/bash
set -e

echo "🧪 Starting E2E Tests..."

# Backup user configs
echo "📦 Backing up configurations..."
cp ~/.config/aerospace/aerospace.toml ~/.config/aerospace/aerospace.toml.backup 2>/dev/null || true

# Install test fixtures
echo "📝 Installing test fixtures..."
cp fixtures/aerospace-test.toml ~/.config/aerospace/aerospace.toml

# Run Hammerspoon tests
echo "🔨 Running Hammerspoon automation..."
/Applications/Hammerspoon.app/Contents/Frameworks/hs/hs hammerspoon/init.lua

# Restore configs
echo "♻️  Restoring configurations..."
mv ~/.config/aerospace/aerospace.toml.backup ~/.config/aerospace/aerospace.toml 2>/dev/null || true

echo "✅ E2E Tests Complete!"
```

### 6.2 Package.json Integration

**IMPLEMENTED DECISION:** See "Decision 3: Test Execution Model" above.

```json
{
  "scripts": {
    "test": "jest",
    "test:unit": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "test:e2e": "./e2e/run-tests.sh",
    "test:all": "npm run test:unit && npm run test:e2e"
  }
}
```

**Usage Guidelines:**
- Developers: Run `npm test` during development (unit tests only)
- Pre-commit: Run `npm test` (fast, CI-friendly)
- Pre-release: Run `npm run test:all` (includes E2E verification)
- CI/CD: Only runs `npm test` (unit tests)

### 6.3 CI/CD Strategy

**DECISION: Local Execution Only (No CI Automation)**

**GitHub Actions Limitations:**
- ❌ No macOS GUI environment on runners
- ❌ Cannot grant Accessibility permissions programmatically
- ❌ Cannot focus windows or simulate keyboard input
- ❌ Hammerspoon requires interactive session

**Why This Is Acceptable:**
- Unit tests already run in CI (100% coverage)
- E2E tests validate UX, not logic (logic is unit-tested)
- Pre-release manual verification is industry-standard for UI tools
- Low release frequency makes manual testing feasible

**Release Process:**
1. Developer runs `npm run test:all` locally
2. All tests pass (unit + E2E)
3. Developer creates release PR with test confirmation
4. GitHub Actions runs unit tests automatically
5. Reviewer verifies E2E confirmation before merge
6. Release tagged and published

**Alternative Options Considered:**
- ❌ Self-hosted macOS runner: High cost, maintenance overhead
- ❌ Docker + VNC macOS VM: Complex, unreliable
- ❌ Cloud macOS CI (CircleCI, etc.): Expensive, overkill for this project

**Documentation Required:**
- Add "Pre-Release Checklist" to CONTRIBUTING.md
- Document E2E test setup in e2e/README.md
- Add release process to README.md

---

## 7. Success Criteria

### 7.1 Test Coverage Goals

- ✅ 100% of user-facing workflows covered
- ✅ All 4 test suites passing (Launch, Search, List, Actions)
- ✅ Minimum 15 test cases implemented
- ✅ Tests run in < 60 seconds total

### 7.2 Quality Metrics

- **Reliability:** Tests pass consistently (≥95% success rate)
- **Maintainability:** Tests are documented and self-explanatory
- **Speed:** Average test execution < 4 seconds per test
- **Coverage:** All critical user paths validated

### 7.3 Deliverables

1. ✅ Complete Hammerspoon test suite (15+ test cases)
2. ✅ Helper libraries (raycast.lua, assertions.lua)
3. ✅ Test fixtures (Aerospace config, Raycast manifests)
4. ✅ Execution script (run-tests.sh)
5. ✅ Documentation (E2E test README)
6. ✅ Updated package.json with test:e2e script

---

## 8. Risks & Mitigations

### 8.1 Technical Risks

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| Raycast UI changes break tests | High | Medium | Use accessibility roles instead of hardcoded positions |
| Hammerspoon accessibility denied | High | Low | Document permission setup in README |
| Timing issues cause flaky tests | Medium | High | Add configurable wait times and retries |
| Extension not found in Raycast | High | Low | Verify extension installed in setup script |
| Clipboard conflicts with other apps | Low | Medium | Clear clipboard before each test |

### 8.2 Operational Risks

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| Developers lack Hammerspoon knowledge | Medium | High | Provide detailed documentation and examples |
| Tests interfere with developer workflow | Medium | Medium | Run tests in isolated environment |
| Config backups fail to restore | High | Low | Add verification step after restore |

---

## 9. Implementation Timeline

### Phase 1: Setup (Week 1)
- [ ] Install and configure Hammerspoon
- [ ] Create directory structure
- [ ] Implement helper libraries (raycast.lua, assertions.lua)
- [ ] Create test fixtures

### Phase 2: Core Tests (Week 2)
- [ ] Implement TC-001: Launch & Discovery
- [ ] Implement TC-010-013: Search functionality
- [ ] Implement TC-020-023: List rendering
- [ ] Debug and fix timing issues

### Phase 3: Advanced Tests (Week 3)
- [ ] Implement TC-030-034: User actions
- [ ] Add clipboard verification
- [ ] Add error state testing
- [ ] Optimize test execution speed

### Phase 4: Integration (Week 4)
- [ ] Create run-tests.sh script
- [ ] Update package.json
- [ ] Write E2E testing documentation
- [ ] Conduct end-to-end validation
- [ ] Create video demo of tests running

---

## 10. Implementation Roadmap

### ✅ CLARIFIED: All Key Decisions Resolved

The following questions from the initial requirements have been answered with concrete implementation decisions:

| Question | Decision | Reference |
|----------|----------|-----------|
| Hammerspoon vs component tests? | **Hammerspoon real UI automation** | Decision 1 |
| Filesystem dependency handling? | **Isolated fixtures with backup/restore** | Decision 2 |
| Run with `npm test` or separate? | **Separate: `npm run test:e2e`** | Decision 3 |
| Real automation vs mocked UI? | **Real Raycast automation (no mocking)** | Decision 4 |
| UI verification method? | **Accessibility API element inspection** | Decision 5 |
| CI integration strategy? | **Local execution only (manual pre-release)** | Section 6.3 |

### Phase 1: Setup (Week 1) - READY TO START
- [ ] Install Hammerspoon on development machine
- [ ] Grant Accessibility permissions (System Preferences → Security & Privacy)
- [ ] Create `e2e/` directory structure
- [ ] Implement `e2e/hammerspoon/lib/raycast.lua` (helper functions)
- [ ] Implement `e2e/hammerspoon/lib/assertions.lua` (test utilities)
- [ ] Create test fixtures in `e2e/fixtures/`
- [ ] Write `e2e/run-tests.sh` with backup/restore logic

### Phase 2: Core Tests (Week 2)
- [ ] Implement TC-001: Launch Raycast and find extension
- [ ] Implement TC-010: Search by keybinding
- [ ] Implement TC-011: Search by command name
- [ ] Implement TC-020: Display Aerospace keybindings
- [ ] Implement TC-021: Display Raycast keybindings
- [ ] Add timing optimizations (reduce waits where possible)

### Phase 3: Advanced Tests (Week 3)
- [ ] Implement TC-030: Copy full keybinding to clipboard
- [ ] Implement TC-031: Copy key only
- [ ] Implement TC-033: Navigate with arrow keys
- [ ] Implement TC-023: Empty configuration error state
- [ ] Add error recovery and cleanup logic

### Phase 4: Integration & Documentation (Week 4)
- [ ] Update `package.json` with test scripts
- [ ] Create `e2e/README.md` with setup instructions
- [ ] Document Hammerspoon installation in main README
- [ ] Add pre-release checklist to CONTRIBUTING.md
- [ ] Record video demo of E2E tests running
- [ ] Validate full test suite end-to-end

### Success Criteria
- ✅ All 12+ E2E test cases passing
- ✅ Tests complete in < 60 seconds
- ✅ Backup/restore works reliably
- ✅ Documentation complete and clear
- ✅ Zero manual intervention required during test run

---

## 11. Answered Questions

### 10.1 For Discussion

1. **Test Frequency:** Should E2E tests run on every commit, PR only, or pre-release?
2. **Test Data:** Should we test against real user configs or only fixtures?
3. **CI Integration:** Is a self-hosted macOS runner available/desired?
4. **Failure Handling:** What should happen if E2E tests fail but unit tests pass?
5. **Test Isolation:** Should tests close Raycast after each scenario or leave it open?

### 10.2 Technical Decisions Needed

1. **Lua vs Node.js:** Pure Hammerspoon/Lua or Node.js wrapper?
2. **Assertion Library:** Custom implementation or external library?
3. **Reporting:** Plain console output or structured test reports (TAP, JUnit)?
4. **Video Recording:** Should tests capture screen recordings for debugging?
5. **Performance:** Is 60 seconds total runtime acceptable?

---

## 11. Answered Questions

### Original Questions (RESOLVED)

**All questions from the requirements gathering phase have been answered:**

### 10.1 For Discussion ✅ RESOLVED

1. **Test Frequency:** Should E2E tests run on every commit, PR only, or pre-release?
   - **ANSWER:** Pre-release only. Unit tests run on every commit/CI. E2E is manual verification before release.

2. **Test Data:** Should we test against real user configs or only fixtures?
   - **ANSWER:** Test fixtures only. Backup real configs, install fixtures, restore after tests.

3. **CI Integration:** Is a self-hosted macOS runner available/desired?
   - **ANSWER:** No. Too expensive and complex. Local execution is sufficient.

4. **Failure Handling:** What should happen if E2E tests fail but unit tests pass?
   - **ANSWER:** Block release. E2E failures indicate UX issues that must be fixed before shipping.

5. **Test Isolation:** Should tests close Raycast after each scenario or leave it open?
   - **ANSWER:** Close after each test suite (not each test). Use `Escape` key to dismiss Raycast window.

### 10.2 Technical Decisions Needed ✅ RESOLVED

1. **Lua vs Node.js:** Pure Hammerspoon/Lua or Node.js wrapper?
   - **ANSWER:** Pure Hammerspoon/Lua. Simpler, more direct, fewer dependencies.

2. **Assertion Library:** Custom implementation or external library?
   - **ANSWER:** Custom implementation (see `lib/assertions.lua`). Simple, tailored to our needs.

3. **Reporting:** Plain console output or structured test reports (TAP, JUnit)?
   - **ANSWER:** Plain console output. Structured reports add complexity for minimal benefit (manual execution).

4. **Video Recording:** Should tests capture screen recordings for debugging?
   - **ANSWER:** No automatic recording. Developer can manually record if needed using macOS screen capture.

5. **Performance:** Is 60 seconds total runtime acceptable?
   - **ANSWER:** Yes. 15 tests × ~4 seconds each = 60s is acceptable for pre-release verification.

---

## 12. Risk Mitigation Plan

### Critical Risks - MITIGATED

| Risk | Original Probability | Mitigation Strategy | Residual Risk |
|------|---------------------|---------------------|---------------|
| Config backup fails | Medium | Checksum validation + manual recovery docs | Low |
| Raycast UI changes | High | Use semantic accessibility roles, not positions | Medium |
| Timing/flakiness | High | Configurable waits + retry logic + element polling | Low |
| Permission denied | Low | Pre-flight check in run-tests.sh + setup docs | Very Low |

### Mitigation Implementation Details

**1. Config Backup Safety:**
```bash
# Before backup
CHECKSUM_BEFORE=$(md5 ~/.config/aerospace/aerospace.toml)
# After restore
CHECKSUM_AFTER=$(md5 ~/.config/aerospace/aerospace.toml.e2e-backup)
if [ "$CHECKSUM_BEFORE" != "$CHECKSUM_AFTER" ]; then
    echo "⚠️  WARNING: Config changed during tests!"
    echo "Original backup: ~/.config/aerospace/aerospace.toml.e2e-backup"
fi
```

**2. Accessibility Role-Based Selectors:**
```lua
-- ❌ BAD: Position-based (brittle)
local item = window:element(1):child(3):child(5)

-- ✅ GOOD: Role-based (resilient)
local list = window:findElement({role = "AXList"})
local items = list:findElements({role = "AXRow"})
```

**3. Smart Waiting:**
```lua
-- ❌ BAD: Fixed delay
hs.timer.usleep(1000000)  -- Always wait 1 second

-- ✅ GOOD: Poll with timeout
function waitForElement(finder, timeout)
    local deadline = os.time() + timeout
    while os.time() < deadline do
        local element = finder()
        if element then return element end
        hs.timer.usleep(100000)  -- Check every 100ms
    end
    error("Timeout waiting for element")
end
```

**4. Permission Pre-Flight Check:**
```bash
# In run-tests.sh
if ! hs -c "return hs.accessibility.isAccessibilityEnabled()" | grep -q "true"; then
    echo "❌ ERROR: Hammerspoon does not have Accessibility permissions"
    echo "   Fix: System Preferences → Security & Privacy → Privacy → Accessibility"
    exit 1
fi
```

---

## 13. References

### 11.1 External Documentation

- **Hammerspoon API:** https://www.hammerspoon.org/docs/
- **Hammerspoon Accessibility:** https://www.hammerspoon.org/docs/hs.axuielement.html
- **Raycast Extensions API:** https://developers.raycast.com/api-reference
- **Aerospace Configuration:** https://github.com/nikitabobko/AeroSpace

### 11.2 Internal Documentation

- [README.md](../README.md) - Project overview
- [TDD_SUMMARY.md](../TDD_SUMMARY.md) - Unit test implementation
- [IMPLEMENTATION_CHECKLIST.md](../IMPLEMENTATION_CHECKLIST.md) - Feature checklist

---

## 12. Appendix

### 12.1 Example Test Case (Full Implementation)

**File:** `e2e/hammerspoon/tests/search.test.lua`

```lua
local raycast = require("lib.raycast")
local assert = require("lib.assertions")

runTest("TC-010: Search by Keybinding", function()
    -- Setup
    local window = raycast.launchRaycast()
    assert.assertTrue(window ~= nil, "Raycast window should open")
    
    raycast.typeInRaycast("Search Keybindings")
    hs.eventtap.keyStroke({}, "return")
    hs.timer.usleep(1000000) -- Wait 1s for extension to load
    
    -- Execute
    raycast.typeInRaycast("alt-k")
    hs.timer.usleep(500000) -- Wait 500ms for filtering
    
    -- Verify
    local itemCount = raycast.countListItems()
    assert.assertGreaterThan(itemCount, 0, "Should have at least one result for 'alt-k'")
    
    -- Cleanup
    hs.eventtap.keyStroke({}, "escape")
end)
```

### 12.2 Glossary

- **E2E Testing:** End-to-end testing that validates complete user workflows
- **Hammerspoon:** macOS automation tool using Lua scripting
- **Accessibility API:** macOS framework for UI inspection and control
- **Raycast:** macOS productivity tool and extension platform
- **Aerospace:** macOS window manager with TOML configuration
- **TOML:** Configuration file format (Tom's Obvious Minimal Language)

---

**Document Status:** ✅ CLARIFIED - Ready for Implementation  
**Next Steps:** Begin Phase 1 (Setup) → Install Hammerspoon and create directory structure  
**Owner:** Engineering Team  
**Last Updated:** 2026-01-07

---

## IMPLEMENTATION SUMMARY

### ✅ All Clarification Questions Resolved

This specification is now complete and ready for implementation. All key decisions have been made:

1. **Testing Approach:** Real Raycast UI automation via Hammerspoon (not component tests)
2. **Filesystem Strategy:** Isolated test fixtures with backup/restore pattern
3. **Execution Model:** Separate `npm run test:e2e` (not part of default `npm test`)
4. **Verification Method:** Accessibility API element inspection (no screenshot comparison)
5. **CI Strategy:** Local execution only (manual pre-release verification)

### Next Actions

**For Developer:**
1. Review this specification
2. Install Hammerspoon on macOS
3. Begin Phase 1: Setup (estimated 1 week)
4. Follow implementation roadmap in Section 10

**For Project:**
- Update package.json with new test scripts
- Create e2e/ directory structure
- Document E2E test requirements in README
- Add pre-release checklist to CONTRIBUTING.md

### Key Deliverables

- `e2e/hammerspoon/` - Test suite implementation
- `e2e/fixtures/` - Test data
- `e2e/run-tests.sh` - Test runner with backup/restore
- `e2e/README.md` - Setup and usage documentation
- Updated `package.json` with test:e2e script
