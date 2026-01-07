-- test-assertions.lua - Simple test to validate assertion library

-- Add lib to path
package.path = package.path .. ";e2e/hammerspoon/lib/?.lua"

local assert = require("assert")

print("Testing assertion library...")

-- Test assertEquals
assert.assertEquals(1, 1, "1 should equal 1")
assert.assertEquals("hello", "hello", "strings should match")

-- Test assertNotNil
assert.assertNotNil(true, "true should not be nil")
assert.assertNotNil(0, "0 should not be nil")

-- Test assertTrue/assertFalse
assert.assertTrue(true, "true should be true")
assert.assertFalse(false, "false should be false")

-- Test assertGreaterThan/assertLessThan
assert.assertGreaterThan(5, 3, "5 > 3")
assert.assertLessThan(3, 5, "3 < 5")

-- Test assertContains
assert.assertContains("hello world", "world", "should find world")

-- Test assertTableContains
local tbl = {1, 2, 3, "foo", "bar"}
assert.assertTableContains(tbl, 2, "should find 2 in table")
assert.assertTableContains(tbl, "foo", "should find foo in table")

-- Test failure cases (should error)
local function testFailure(fn, expectedError)
  local success, err = pcall(fn)
  if success then
    error("Expected test to fail but it passed")
  end
  if expectedError and not string.find(err, expectedError) then
    error(string.format("Expected error containing '%s' but got '%s'", expectedError, err))
  end
end

testFailure(function() assert.assertEquals(1, 2) end, "Expected 2 but got 1")
testFailure(function() assert.assertNil(true) end, "Expected nil")
testFailure(function() assert.assertTrue(false) end, "Expected true")
testFailure(function() assert.assertGreaterThan(3, 5) end, "greater than")
testFailure(function() assert.assertContains("hello", "world") end, "contain")

print("✅ All assertion tests passed!")
