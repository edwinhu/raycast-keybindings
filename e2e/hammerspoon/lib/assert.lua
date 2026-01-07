-- assert.lua - Simple assertion library for Hammerspoon tests

local M = {}

-- Basic assertion - value must be truthy
function M.assert(condition, message)
  if not condition then
    error(message or "Assertion failed", 2)
  end
end

-- Assert equality
function M.assertEquals(actual, expected, message)
  if actual ~= expected then
    local msg = message or string.format("Expected %s but got %s", tostring(expected), tostring(actual))
    error(msg, 2)
  end
end

-- Assert not nil
function M.assertNotNil(value, message)
  if value == nil then
    error(message or "Expected value not to be nil", 2)
  end
end

-- Assert nil
function M.assertNil(value, message)
  if value ~= nil then
    error(message or string.format("Expected nil but got %s", tostring(value)), 2)
  end
end

-- Assert true
function M.assertTrue(value, message)
  if value ~= true then
    error(message or string.format("Expected true but got %s", tostring(value)), 2)
  end
end

-- Assert false
function M.assertFalse(value, message)
  if value ~= false then
    error(message or string.format("Expected false but got %s", tostring(value)), 2)
  end
end

-- Assert greater than
function M.assertGreaterThan(actual, threshold, message)
  if not (actual > threshold) then
    local msg = message or string.format("Expected %s to be greater than %s", tostring(actual), tostring(threshold))
    error(msg, 2)
  end
end

-- Assert less than
function M.assertLessThan(actual, threshold, message)
  if not (actual < threshold) then
    local msg = message or string.format("Expected %s to be less than %s", tostring(actual), tostring(threshold))
    error(msg, 2)
  end
end

-- Assert contains (for strings)
function M.assertContains(haystack, needle, message)
  if type(haystack) ~= "string" then
    error("assertContains requires string haystack", 2)
  end
  if not string.find(haystack, needle, 1, true) then
    local msg = message or string.format("Expected '%s' to contain '%s'", haystack, needle)
    error(msg, 2)
  end
end

-- Assert table contains value
function M.assertTableContains(tbl, value, message)
  if type(tbl) ~= "table" then
    error("assertTableContains requires table", 2)
  end
  for _, v in ipairs(tbl) do
    if v == value then
      return
    end
  end
  local msg = message or string.format("Expected table to contain %s", tostring(value))
  error(msg, 2)
end

return M
