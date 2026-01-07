# Hammerspoon E2E Test Implementation Plan

**Created:** 2026-01-07  
**Status:** 🔶 AWAITING APPROVAL  
**Project:** Raycast Keybindings Extension  

---

## Executive Summary

This document presents **3 architectural approaches** for implementing end-to-end tests using Hammerspoon automation. Each approach balances different trade-offs between complexity, maintainability, and integration with the existing Jest test suite.

**Current State:**
- ✅ Unit tests complete (Jest + ts-jest, 100% coverage)
- ✅ Test fixtures exist (`src/__fixtures__/`)
- ✅ Clear requirements documented in SPEC.md
- 🔶 E2E implementation pending

**Decision Required:** Choose one of the three approaches below.

---

## Approach 1: Pure Lua with Custom Test Framework

### Architecture Overview

```
e2e/
├── hammerspoon/
│   ├── init.lua                 # Main test runner
│   ├── lib/
│   │   ├── raycast.lua          # Raycast automation helpers
│   │   ├── assert.lua           # Custom assertion library
│   │   ├── fixtures.lua         # Fixture management
│   │   └── reporter.lua         # TAP/JSON output formatter
│   ├── tests/
│   │   ├── 01-launch.lua        # Launch & discovery tests
│   │   ├── 02-search.lua        # Search functionality
│   │   ├── 03-list.lua          # List rendering verification
│   │   └── 04-actions.lua       # User actions (copy, navigation)
│   └── config.lua               # Test configuration
├── fixtures/
│   ├── aerospace-test.toml      # Test Aerospace config
│   └── raycast-manifest.json    # Mock extension manifest
├── scripts/
│   ├── backup-configs.sh        # Backup user configs
│   ├── restore-configs.sh       # Restore user configs
│   └── setup-fixtures.sh        # Install test fixtures
└── run-tests.sh                 # Main test execution script
```

### Test Execution Flow

```bash
# npm run test:e2e
./e2e/run-tests.sh
├─> 1. Check prerequisites (Hammerspoon, permissions)
├─> 2. Backup user configs (./scripts/backup-configs.sh)
├─> 3. Install test fixtures (./scripts/setup-fixtures.sh)
├─> 4. Run Hammerspoon tests (hs -c e2e/hammerspoon/init.lua)
├─> 5. Parse test output (TAP format)
├─> 6. Restore configs (./scripts/restore-configs.sh)
└─> 7. Exit with test result code
```

### Example Test Structure

**File:** `e2e/hammerspoon/tests/01-launch.lua`

```lua
local raycast = require("lib.raycast")
local assert = require("lib.assert")

return function(runner)
    runner:test("TC-001: Launch Raycast and find extension", function()
        -- 1. Launch Raycast
        local window = raycast.launch()
        assert.isNotNil(window, "Raycast window should open")
        
        -- 2. Type command name
        raycast.typeText("Search Keybindings")
        raycast.wait(500)
        
        -- 3. Verify extension appears
        local items = raycast.getListItems()
        assert.greaterThan(#items, 0, "Should have search results")
        assert.contains(items[1].title, "Search Keybindings")
        
        -- 4. Launch extension
        raycast.pressKey("return")
        raycast.wait(1000)
        
        -- 5. Verify extension window
        local extensionWindow = raycast.getCurrentWindow()
        assert.equals(extensionWindow.title, "Search Keybindings")
    end)
    
    runner:test("TC-002: Handle missing extension gracefully", function()
        -- Test error handling
    end)
end
```

### Fixture Management

**File:** `e2e/scripts/setup-fixtures.sh`

```bash
#!/bin/bash
set -euo pipefail

BACKUP_DIR="/tmp/raycast-e2e-backup-$$"
AEROSPACE_CONFIG="$HOME/.config/aerospace/aerospace.toml"
FIXTURES_DIR="$(dirname "$0")/../fixtures"

# Create backup directory
mkdir -p "$BACKUP_DIR"

# Backup existing Aerospace config
if [ -f "$AEROSPACE_CONFIG" ]; then
    echo "📦 Backing up Aerospace config..."
    cp "$AEROSPACE_CONFIG" "$BACKUP_DIR/aerospace.toml"
    echo "$BACKUP_DIR" > /tmp/raycast-e2e-backup-path
fi

# Install test fixtures
echo "🔧 Installing test fixtures..."
mkdir -p "$(dirname "$AEROSPACE_CONFIG")"
cp "$FIXTURES_DIR/aerospace-test.toml" "$AEROSPACE_CONFIG"

echo "✅ Fixtures installed successfully"
```

### Test Reporter

**File:** `e2e/hammerspoon/lib/reporter.lua`

```lua
-- TAP (Test Anything Protocol) reporter
local M = {
    testCount = 0,
    passedCount = 0,
    failedCount = 0,
    results = {}
}

function M:startSuite()
    print("TAP version 13")
end

function M:recordTest(name, passed, error)
    self.testCount = self.testCount + 1
    
    if passed then
        self.passedCount = self.passedCount + 1
        print(string.format("ok %d - %s", self.testCount, name))
    else
        self.failedCount = self.failedCount + 1
        print(string.format("not ok %d - %s", self.testCount, name))
        print("  ---")
        print("  error: " .. tostring(error))
        print("  ...")
    end
    
    table.insert(self.results, {name = name, passed = passed, error = error})
end

function M:endSuite()
    print(string.format("1..%d", self.testCount))
    print(string.format("# tests %d", self.testCount))
    print(string.format("# pass %d", self.passedCount))
    print(string.format("# fail %d", self.failedCount))
    
    -- Exit with failure code if any tests failed
    if self.failedCount > 0 then
        os.exit(1)
    end
end

return M
```

### Package.json Integration

```json
{
  "scripts": {
    "test": "jest",
    "test:unit": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "test:e2e": "./e2e/run-tests.sh",
    "test:e2e:debug": "hs -c e2e/hammerspoon/init.lua",
    "test:all": "npm run test:unit && npm run test:e2e"
  }
}
```

### Pros ✅

1. **Full Control**: Complete control over test framework, assertions, and reporting
2. **No Dependencies**: Pure Lua, no npm packages required
3. **Fast Execution**: Direct Hammerspoon execution, no wrapper overhead
4. **Simple Setup**: Straightforward installation and configuration
5. **Debuggable**: Can run `hs` command directly for debugging

### Cons ❌

1. **Custom Framework**: Need to build/maintain custom assertion library
2. **No Jest Integration**: Separate test output, not unified with unit tests
3. **Limited Tooling**: No IDE integration, syntax highlighting may be basic
4. **Lua Learning Curve**: Team needs to learn Lua syntax
5. **Manual Reporting**: Need to implement TAP/JSON output parsing

### Estimated Implementation Time

- **Setup & Infrastructure**: 2-3 hours
- **Core Helpers**: 3-4 hours  
- **Test Cases**: 4-6 hours
- **CI/Script Integration**: 2-3 hours
- **Total**: ~12-16 hours

---

## Approach 2: TypeScript Wrapper with hs-automation

### Architecture Overview

```
e2e/
├── tests/
│   ├── setup.ts                 # Test setup/teardown
│   ├── helpers/
│   │   ├── raycast.ts           # TypeScript Raycast helpers
│   │   ├── fixtures.ts          # Fixture management
│   │   └── accessibility.ts     # Accessibility API wrappers
│   ├── launch.e2e.ts            # Launch tests
│   ├── search.e2e.ts            # Search tests
│   ├── list.e2e.ts              # List rendering tests
│   └── actions.e2e.ts           # Actions tests
├── fixtures/
│   ├── aerospace-test.toml
│   └── raycast-manifest.json
├── hammerspoon/
│   └── bridge.lua               # Minimal Lua bridge for hs-automation
└── jest.e2e.config.js           # Jest config for E2E tests
```

### Technology Stack

- **Test Framework**: Jest (reuse existing setup)
- **Automation Bridge**: Custom Node.js wrapper calling `hs` CLI
- **Assertions**: Jest's built-in `expect()` API
- **TypeScript**: Full type safety and IDE support

### Test Execution Flow

```bash
# npm run test:e2e
jest --config jest.e2e.config.js
├─> Jest discovers *.e2e.ts files
├─> setup.ts: Backup configs, install fixtures
├─> Each test file:
│   ├─> Import raycast helpers
│   ├─> Call Hammerspoon via child_process.spawn()
│   ├─> Parse accessibility API results
│   └─> Assert with expect()
└─> teardown.ts: Restore configs
```

### Example Test Structure

**File:** `e2e/tests/launch.e2e.ts`

```typescript
import { launchRaycast, findExtension, waitForWindow } from './helpers/raycast';
import { setupFixtures, restoreConfigs } from './helpers/fixtures';

describe('E2E: Launch & Discovery', () => {
  beforeAll(async () => {
    await setupFixtures();
  });

  afterAll(async () => {
    await restoreConfigs();
  });

  it('TC-001: should launch Raycast and find extension', async () => {
    // Launch Raycast
    const window = await launchRaycast();
    expect(window).toBeDefined();
    expect(window.name).toBe('Raycast');

    // Search for extension
    await window.type('Search Keybindings');
    await window.wait(500);

    // Verify extension appears
    const items = await window.getListItems();
    expect(items.length).toBeGreaterThan(0);
    expect(items[0].title).toContain('Search Keybindings');

    // Launch extension
    await window.pressKey('return');
    await waitForWindow('Search Keybindings', 2000);

    // Verify extension loaded
    const extensionWindow = await window.getFrontmost();
    expect(extensionWindow.title).toBe('Search Keybindings');
  }, 10000); // 10s timeout

  it('TC-002: should handle missing extension gracefully', async () => {
    // Test implementation
  });
});
```

### Hammerspoon Bridge

**File:** `e2e/helpers/raycast.ts`

```typescript
import { execSync, spawn } from 'child_process';

export class RaycastWindow {
  constructor(private windowId: string) {}

  async type(text: string): Promise<void> {
    const script = `
      hs.eventtap.keyStrokes("${text}")
      return true
    `;
    return this.executeHammerspoon(script);
  }

  async pressKey(key: string, modifiers: string[] = []): Promise<void> {
    const mods = modifiers.length > 0 ? `{"${modifiers.join('","')}"}` : '{}';
    const script = `
      hs.eventtap.keyStroke(${mods}, "${key}")
      return true
    `;
    return this.executeHammerspoon(script);
  }

  async getListItems(): Promise<Array<{ title: string; subtitle?: string }>> {
    const script = `
      local window = hs.window.frontmostWindow()
      local ui = hs.axuielement.windowElement(window)
      local list = ui:elementSearch({role = "AXList"})[1]
      
      local items = {}
      if list then
        for _, child in ipairs(list:attributeValue("AXChildren")) do
          table.insert(items, {
            title = child:attributeValue("AXTitle") or "",
            subtitle = child:attributeValue("AXDescription") or ""
          })
        end
      end
      
      return hs.json.encode(items)
    `;
    
    const result = await this.executeHammerspoon(script);
    return JSON.parse(result);
  }

  private async executeHammerspoon(script: string): Promise<any> {
    return new Promise((resolve, reject) => {
      const proc = spawn('hs', ['-c', script]);
      let stdout = '';
      let stderr = '';

      proc.stdout.on('data', (data) => stdout += data);
      proc.stderr.on('data', (data) => stderr += data);

      proc.on('close', (code) => {
        if (code !== 0) {
          reject(new Error(`Hammerspoon error: ${stderr}`));
        } else {
          resolve(stdout.trim());
        }
      });
    });
  }

  async wait(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export async function launchRaycast(): Promise<RaycastWindow> {
  const script = `
    hs.eventtap.keyStroke({"cmd"}, "space")
    hs.timer.usleep(1000000)
    
    local window = hs.window.find("Raycast")
    if window then
      return window:id()
    end
    return nil
  `;
  
  const proc = spawn('hs', ['-c', script]);
  return new Promise((resolve, reject) => {
    let stdout = '';
    proc.stdout.on('data', (data) => stdout += data);
    proc.on('close', (code) => {
      if (code === 0 && stdout.trim()) {
        resolve(new RaycastWindow(stdout.trim()));
      } else {
        reject(new Error('Failed to launch Raycast'));
      }
    });
  });
}

export async function waitForWindow(name: string, timeout: number): Promise<boolean> {
  const script = `
    local startTime = hs.timer.secondsSinceEpoch()
    while hs.timer.secondsSinceEpoch() - startTime < ${timeout / 1000} do
      local window = hs.window.find("${name}")
      if window then
        return "true"
      end
      hs.timer.usleep(100000)
    end
    return "false"
  `;
  
  const result = execSync(`hs -c '${script}'`).toString().trim();
  return result === 'true';
}
```

### Jest Configuration

**File:** `e2e/jest.e2e.config.js`

```javascript
export default {
  preset: 'ts-jest',
  testEnvironment: 'node', // Node environment (not jsdom)
  roots: ['<rootDir>/e2e/tests'],
  testMatch: ['**/*.e2e.ts'],
  moduleFileExtensions: ['ts', 'js', 'json'],
  testTimeout: 30000, // 30 seconds per test
  maxWorkers: 1, // Run tests serially (UI can't be parallelized)
  globalSetup: '<rootDir>/e2e/tests/setup.ts',
  globalTeardown: '<rootDir>/e2e/tests/teardown.ts',
};
```

### Pros ✅

1. **TypeScript Integration**: Full type safety, IntelliSense, and refactoring support
2. **Jest Familiarity**: Same test framework as unit tests
3. **Better Tooling**: VS Code integration, debugging, coverage
4. **Reusable Patterns**: Share test helpers, fixtures with unit tests
5. **Unified Reporting**: All test results in same format

### Cons ❌

1. **Complexity**: Additional abstraction layer (TypeScript → hs CLI → Lua)
2. **Performance**: Spawning `hs` process for each action is slower
3. **Error Handling**: Harder to debug failures across process boundaries
4. **IPC Overhead**: JSON serialization for every Accessibility API call
5. **Maintenance**: Two codebases (TypeScript wrapper + Lua bridge)

### Estimated Implementation Time

- **Hammerspoon Bridge**: 4-5 hours
- **TypeScript Helpers**: 4-6 hours
- **Jest Configuration**: 2-3 hours
- **Test Cases**: 4-6 hours
- **Integration & Debugging**: 3-4 hours
- **Total**: ~18-24 hours

---

## Approach 3: Hybrid - Lua Tests with TypeScript Test Runner

### Architecture Overview

```
e2e/
├── hammerspoon/
│   ├── tests/
│   │   ├── 01-launch.lua        # Pure Lua tests
│   │   ├── 02-search.lua
│   │   ├── 03-list.lua
│   │   └── 04-actions.lua
│   ├── lib/
│   │   ├── raycast.lua          # Raycast helpers (Lua)
│   │   ├── assert.lua           # Assertion library (Lua)
│   │   └── json.lua             # JSON output formatter
│   └── runner.lua               # Test runner (outputs JSON)
├── tests/
│   ├── runner.e2e.ts            # TypeScript wrapper/orchestrator
│   ├── fixtures.ts              # Fixture management (TypeScript)
│   └── reporter.ts              # Jest reporter adapter
├── fixtures/
│   ├── aerospace-test.toml
│   └── raycast-manifest.json
└── jest.e2e.config.js
```

### Execution Flow

```typescript
// e2e/tests/runner.e2e.ts
import { spawn } from 'child_process';
import { setupFixtures, restoreConfigs } from './fixtures';

describe('E2E: Hammerspoon Test Suite', () => {
  beforeAll(async () => {
    await setupFixtures();
  });

  afterAll(async () => {
    await restoreConfigs();
  });

  it('should run all Hammerspoon E2E tests', async () => {
    const proc = spawn('hs', ['-c', 'e2e/hammerspoon/runner.lua']);
    
    let stdout = '';
    proc.stdout.on('data', (data) => stdout += data);

    await new Promise((resolve, reject) => {
      proc.on('close', (code) => {
        // Parse JSON output from Lua runner
        const results = JSON.parse(stdout);
        
        // Convert to Jest assertions
        results.tests.forEach(test => {
          if (!test.passed) {
            console.error(`  ✗ ${test.name}: ${test.error}`);
          }
        });

        expect(results.failed).toBe(0);
        
        if (code === 0) {
          resolve(null);
        } else {
          reject(new Error(`Tests failed: ${results.failed} failures`));
        }
      });
    });
  }, 60000); // 60s timeout for entire suite
});
```

### Lua Test Runner with JSON Output

**File:** `e2e/hammerspoon/runner.lua`

```lua
local json = require("lib.json")
local results = {
    tests = {},
    passed = 0,
    failed = 0
}

function runTest(name, testFn)
    local success, err = pcall(testFn)
    
    local testResult = {
        name = name,
        passed = success,
        error = success and nil or tostring(err)
    }
    
    table.insert(results.tests, testResult)
    
    if success then
        results.passed = results.passed + 1
    else
        results.failed = results.failed + 1
    end
end

-- Load and run all test files
require("tests.01-launch")
require("tests.02-search")
require("tests.03-list")
require("tests.04-actions")

-- Output JSON results
print(json.encode(results))

-- Exit with appropriate code
os.exit(results.failed > 0 and 1 or 0)
```

### Test Structure (Lua)

```lua
-- e2e/hammerspoon/tests/01-launch.lua
local raycast = require("lib.raycast")
local assert = require("lib.assert")

runTest("TC-001: Launch Raycast and find extension", function()
    local window = raycast.launch()
    assert.isNotNil(window, "Raycast window should open")
    
    raycast.typeText("Search Keybindings")
    raycast.wait(500)
    
    local items = raycast.getListItems()
    assert.greaterThan(#items, 0, "Should have search results")
end)

runTest("TC-002: Handle missing extension", function()
    -- Test implementation
end)
```

### Fixture Management (TypeScript)

```typescript
// e2e/tests/fixtures.ts
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { execSync } from 'child_process';

const BACKUP_DIR = path.join(os.tmpdir(), `raycast-e2e-backup-${process.pid}`);
const AEROSPACE_CONFIG = path.join(os.homedir(), '.config/aerospace/aerospace.toml');
const FIXTURES_DIR = path.join(__dirname, '../fixtures');

export async function setupFixtures(): Promise<void> {
  // Create backup directory
  fs.mkdirSync(BACKUP_DIR, { recursive: true });

  // Backup Aerospace config
  if (fs.existsSync(AEROSPACE_CONFIG)) {
    console.log('📦 Backing up Aerospace config...');
    fs.copyFileSync(
      AEROSPACE_CONFIG,
      path.join(BACKUP_DIR, 'aerospace.toml')
    );
  }

  // Install test fixtures
  console.log('🔧 Installing test fixtures...');
  fs.mkdirSync(path.dirname(AEROSPACE_CONFIG), { recursive: true });
  fs.copyFileSync(
    path.join(FIXTURES_DIR, 'aerospace-test.toml'),
    AEROSPACE_CONFIG
  );

  // Reload Aerospace to pick up new config
  try {
    execSync('aerospace reload-config', { stdio: 'ignore' });
  } catch (e) {
    console.warn('⚠️  Could not reload Aerospace (may not be running)');
  }

  console.log('✅ Fixtures installed successfully');
}

export async function restoreConfigs(): Promise<void> {
  console.log('🔄 Restoring original configs...');

  // Restore Aerospace config
  const backupFile = path.join(BACKUP_DIR, 'aerospace.toml');
  if (fs.existsSync(backupFile)) {
    fs.copyFileSync(backupFile, AEROSPACE_CONFIG);
  }

  // Clean up backup directory
  fs.rmSync(BACKUP_DIR, { recursive: true, force: true });

  console.log('✅ Configs restored successfully');
}
```

### Package.json

```json
{
  "scripts": {
    "test": "jest",
    "test:unit": "jest --config jest.config.js",
    "test:e2e": "jest --config e2e/jest.e2e.config.js",
    "test:e2e:debug": "hs -c e2e/hammerspoon/runner.lua",
    "test:all": "npm run test:unit && npm run test:e2e"
  }
}
```

### Pros ✅

1. **Best of Both Worlds**: Lua tests (fast, direct) + TypeScript tooling
2. **Jest Integration**: Unified test reporting and CI integration
3. **Fixture Management**: TypeScript handles complex setup/teardown
4. **Performance**: Lua tests run directly, minimal overhead
5. **Maintainable**: Clear separation of concerns
6. **Debuggable**: Can run Lua tests standalone or through Jest

### Cons ❌

1. **Two Languages**: Need to work with both TypeScript and Lua
2. **Setup Complexity**: More moving parts than pure Lua approach
3. **Learning Curve**: Team needs to understand both systems
4. **Debugging Complexity**: Failures could be in Lua or TypeScript layer

### Estimated Implementation Time

- **Lua Tests & Helpers**: 4-5 hours
- **JSON Reporter**: 1-2 hours
- **TypeScript Runner**: 2-3 hours
- **Fixture Management**: 2-3 hours
- **Jest Integration**: 2-3 hours
- **Test Cases**: 4-6 hours
- **Total**: ~15-22 hours

---

## Comparison Matrix

| Criterion | Approach 1: Pure Lua | Approach 2: TypeScript Wrapper | Approach 3: Hybrid |
|-----------|---------------------|-------------------------------|-------------------|
| **Complexity** | Low | High | Medium |
| **Performance** | Fastest | Slowest | Fast |
| **Type Safety** | None | Full | Partial |
| **IDE Support** | Basic | Excellent | Good |
| **Jest Integration** | None | Full | Full |
| **Learning Curve** | Lua only | TypeScript + Lua | Both languages |
| **Debugging** | Direct | Complex | Moderate |
| **Maintenance** | Low | High | Medium |
| **Implementation Time** | 12-16h | 18-24h | 15-22h |
| **CI Integration** | Manual parsing | Native Jest | Native Jest |
| **Fixture Management** | Bash scripts | TypeScript | TypeScript |

---

## Recommendation

### 🏆 Recommended: Approach 3 (Hybrid)

**Rationale:**

1. **Pragmatic Balance**: Combines the performance/simplicity of Lua tests with the tooling/integration benefits of TypeScript
2. **Team Familiarity**: Leverages existing TypeScript/Jest knowledge for test runner and fixtures
3. **Future-Proof**: Easy to extend with more sophisticated fixture management or reporting
4. **Best Developer Experience**: 
   - Write tests in Lua (closer to Hammerspoon API)
   - Manage complex setup in TypeScript (better tooling)
   - View results in Jest (unified reporting)

### Implementation Priority

**Phase 1: Core Infrastructure** (Week 1)
1. Create directory structure
2. Implement fixture management (TypeScript)
3. Build basic Lua helpers (raycast.lua, assert.lua)
4. Set up Jest runner

**Phase 2: Basic Tests** (Week 1-2)
1. Implement TC-001: Launch & find extension
2. Implement TC-010: Search by keybinding
3. Verify end-to-end workflow

**Phase 3: Full Test Suite** (Week 2)
1. Implement remaining test cases
2. Add error handling and edge cases
3. Document test usage in README

**Phase 4: Polish & CI** (Week 3)
1. Add npm scripts
2. Create troubleshooting guide
3. Update CONTRIBUTING.md

---

## Next Steps

**Please review these approaches and confirm:**

1. ✅ Which approach to implement? (Recommendation: Approach 3)
2. ✅ Any additional requirements or constraints?
3. ✅ Timeline expectations?
4. ✅ Any specific test scenarios to prioritize?

**Once approved, I will:**
1. Create the directory structure
2. Implement the core infrastructure
3. Build the first test case end-to-end
4. Iterate on remaining test scenarios

---

## Questions & Considerations

### Outstanding Questions

1. **Hammerspoon Installation**: Should we include Hammerspoon installation in docs, or assume it's pre-installed?
2. **Fixture Scope**: Should we also create fixtures for Raycast extensions, or only test against real installed extensions?
3. **Test Data**: Do we need multiple fixture variants (empty, partial, full) for different scenarios?
4. **Accessibility Permissions**: How should we handle the initial Accessibility permission prompt?

### Risk Mitigation

1. **Config Corruption**: Checksums + automatic restore on failure
2. **Test Flakiness**: Generous timeouts, retry logic for UI interactions
3. **Version Compatibility**: Document tested Hammerspoon/Raycast versions
4. **Parallel Execution**: Tests must run serially (maxWorkers: 1)

---

**Status**: 🔶 Awaiting approval to proceed with implementation
