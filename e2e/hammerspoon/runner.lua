-- runner.lua - Test runner that outputs JSON results
-- This is the main entry point for running Hammerspoon E2E tests

-- Add lib directory to package path
package.path = package.path .. ";e2e/hammerspoon/lib/?.lua;e2e/hammerspoon/tests/?.lua"

local json = require("json")

-- Global test results
local results = {
  tests = {},
  passed = 0,
  failed = 0,
  total = 0
}

-- Global test runner function
function runTest(name, testFn)
  results.total = results.total + 1
  
  local success, err = pcall(testFn)
  
  local testResult = {
    name = name,
    passed = success,
    error = success and json.encode(nil) or tostring(err)
  }
  
  table.insert(results.tests, testResult)
  
  if success then
    results.passed = results.passed + 1
    print(string.format("  ✓ %s", name))
  else
    results.failed = results.failed + 1
    print(string.format("  ✗ %s", name))
    print(string.format("    Error: %s", tostring(err)))
  end
end

-- Load test files
print("Running E2E Tests...")
print("")

-- Check if Hammerspoon API is available
if not hs then
  print("⚠️  Warning: Hammerspoon API (hs) not available")
  print("   Tests will run but Hammerspoon-specific functionality will be mocked")
  print("")
end

-- Import test suites (will be created in Task 2)
-- require("01-launch")
-- require("02-search")
-- require("03-list")
-- require("04-actions")

-- For now, just run a simple smoke test
runTest("Smoke test - runner works", function()
  local assert = require("assert")
  assert.assertEquals(1, 1, "Basic assertion should work")
end)

runTest("Smoke test - JSON encoding works", function()
  local assert = require("assert")
  local result = json.encode({foo = "bar", num = 42})
  assert.assertContains(result, "foo", "JSON should contain key")
end)

-- Output JSON results
print("")
print("─────────────────────────────────────────")
print(string.format("Tests: %d passed, %d failed, %d total", results.passed, results.failed, results.total))
print("─────────────────────────────────────────")
print("")
print("JSON_RESULTS_START")
print(json.encode(results))
print("JSON_RESULTS_END")

-- Exit with appropriate code
os.exit(results.failed > 0 and 1 or 0)
