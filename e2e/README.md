# E2E Testing for Raycast Keybindings Extension

End-to-end tests that verify the complete user workflow using Hammerspoon automation of the Raycast UI.

## Architecture

**Hybrid Approach (TypeScript + Lua)**

- **TypeScript**: Fixture management, test orchestration, npm integration
- **Lua**: Hammerspoon automation, UI interaction, assertions
- **Integration**: Jest test runner wraps Lua execution via JSON output

## Current Status

### ✅ Completed (Phase 1: Infrastructure)

- Directory structure created
- Fixture management system (backup/restore configs)
- Lua assertion library (`e2e/hammerspoon/lib/assert.lua`)
- JSON encoder for Lua (`e2e/hammerspoon/lib/json.lua`)
- Basic test runner (`e2e/hammerspoon/runner.lua`)
- Jest E2E configuration (`jest.e2e.config.js`)
- npm scripts (`test:e2e`, `test:all`)
- Test fixtures (`e2e/fixtures/aerospace-test.toml`)

**Test Results:**
```bash
npm run test:e2e
# ✅ 6 tests passing (fixture management)

npm run test:all  
# ✅ 20 unit tests + 6 E2E tests = 26 total passing
```

### ⏳ TODO (Future Phases)

**Phase 2: Hammerspoon Automation**
- [ ] `e2e/hammerspoon/lib/raycast.lua` - Raycast UI automation helpers
- [ ] Launch Raycast programmatically
- [ ] Trigger extension commands via AppleScript
- [ ] Query UI elements via Accessibility API
- [ ] Simulate keyboard input and search

**Phase 3: Test Cases**
- [ ] TC-001: Launch & discover extension
- [ ] TC-010: Search for keybindings (filter test)
- [ ] TC-020: List rendering (sections, items)
- [ ] TC-030: Copy keybinding action
- [ ] Full test suite per `.claude/SPEC.md`

**Phase 4: Integration**
- [ ] TypeScript runner orchestration (`e2e/tests/runner.e2e.ts`)
- [ ] CI/CD considerations (manual pre-release step)
- [ ] Documentation updates

## Directory Structure

```
e2e/
├── README.md                      # This file
├── fixtures/                      # Test data
│   ├── aerospace-test.toml        # Sample Aerospace config
│   └── README.md                  # Fixture documentation
├── hammerspoon/                   # Lua automation code
│   ├── runner.lua                 # Test runner (JSON output)
│   ├── test-assertions.lua        # Tests for assertion library
│   ├── lib/
│   │   ├── assert.lua            # Assertion library
│   │   ├── json.lua              # JSON encoder
│   │   └── raycast.lua           # (TODO) Raycast automation
│   └── tests/
│       └── *.lua                 # (TODO) Actual test cases
└── tests/                         # TypeScript test orchestration
    ├── fixtures.ts                # Fixture backup/restore
    ├── fixtures.test.ts           # Fixture management tests
    └── runner.e2e.ts             # (TODO) E2E runner integration
```

## Prerequisites

### Required

- **Node.js** - Already installed (for npm/Jest)
- **TypeScript** - Already installed
- **Jest** - Already configured

### For Full E2E Tests (Phase 2+)

- **Hammerspoon** - macOS automation tool
  ```bash
  brew install --cask hammerspoon
  ```

- **Raycast** - Already installed (the extension being tested)

- **Aerospace** (optional) - Window manager with keybindings
  ```bash
  brew install --cask nikitabobko/tap/aerospace
  ```

## Running Tests

### Current Infrastructure Tests

```bash
# Run E2E infrastructure tests only
npm run test:e2e

# Run all tests (unit + E2E)
npm run test:all

# Run unit tests only  
npm test
```

### Future Full E2E Tests (After Phase 2+)

```bash
# Run complete E2E suite with Hammerspoon
npm run test:e2e

# Expected behavior:
# 1. Backup user configs (~/.config/aerospace/)
# 2. Install test fixtures
# 3. Launch Raycast via Hammerspoon
# 4. Run UI automation tests
# 5. Restore user configs
# 6. Generate test report
```

## Test Fixture Management

The E2E tests use temporary config files to avoid modifying your real configuration:

**Backup Strategy:**
- Before tests: Backup to `/tmp/raycast-e2e-backup-<pid>/`
- During tests: Use fixtures from `e2e/fixtures/`
- After tests: Restore from backup automatically

**Safety Features:**
- Unique backup directory per test run (process ID)
- Graceful handling of missing configs
- Force cleanup on exit
- Manual recovery documentation in case of failures

## Troubleshooting

### E2E Tests Not Running

**Issue:** `npm run test:e2e` fails with "Missing script"  
**Solution:** Ensure you're on the latest version with npm scripts added

### Hammerspoon Not Found

**Issue:** Lua tests fail with "Hammerspoon API not available"  
**Solution:** Install Hammerspoon or run infrastructure tests only:
```bash
npm run test:e2e -- e2e/tests/fixtures.test.ts
```

### Config Backup Failed

**Issue:** Tests fail to restore configs  
**Solution:** Manual recovery:
```bash
# Find your backup
ls /tmp/raycast-e2e-backup-*/

# Restore manually
cp /tmp/raycast-e2e-backup-<pid>/aerospace.toml ~/.config/aerospace/
```

## Development Workflow

### Adding New Test Cases

1. **Write Lua test** in `e2e/hammerspoon/tests/`:
   ```lua
   local assert = require('lib.assert')
   local raycast = require('lib.raycast')
   
   -- TC-001: Launch extension
   raycast.launch()
   assert.assertTrue(raycast.isRunning(), "Raycast should be running")
   ```

2. **Register in runner** (`e2e/hammerspoon/runner.lua`)

3. **Create TypeScript wrapper** in `e2e/tests/`:
   ```typescript
   import { runLuaTest } from './runner';
   
   test('TC-001: Launch extension', async () => {
     const result = await runLuaTest('tc-001-launch');
     expect(result.success).toBe(true);
   });
   ```

4. **Run tests**:
   ```bash
   npm run test:e2e
   ```

### Testing Iteration

```bash
# Watch mode for quick iteration
npm run test:e2e -- --watch

# Run specific test file
npm run test:e2e -- e2e/tests/fixtures.test.ts

# Verbose output
npm run test:e2e -- --verbose
```

## Related Documentation

- [.claude/SPEC.md](../.claude/SPEC.md) - Complete E2E testing specification
- [.claude/PLAN.md](../.claude/PLAN.md) - Architecture approaches (Hybrid chosen)
- [.claude/LEARNINGS.md](../.claude/LEARNINGS.md) - Implementation log
- [.claude/E2E_DECISIONS.md](../.claude/E2E_DECISIONS.md) - Key decisions summary

## Contributing

When adding E2E tests, follow the TDD workflow:

1. **Write test first** - Define expected behavior
2. **Run test** - Verify it fails appropriately
3. **Implement** - Add minimal code to pass
4. **Refactor** - Clean up while tests pass
5. **Document** - Update LEARNINGS.md with findings

See `.claude/PLAN.md` for detailed implementation approach.
