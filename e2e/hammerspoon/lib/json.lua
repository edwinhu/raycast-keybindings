-- json.lua - Simple JSON encoder for test results

local M = {}

local function escape(str)
  str = string.gsub(str, "\\", "\\\\")
  str = string.gsub(str, '"', '\\"')
  str = string.gsub(str, "\n", "\\n")
  str = string.gsub(str, "\r", "\\r")
  str = string.gsub(str, "\t", "\\t")
  return str
end

local function encode_value(value)
  local vtype = type(value)
  
  if vtype == "nil" then
    return "null"
  elseif vtype == "boolean" then
    return value and "true" or "false"
  elseif vtype == "number" then
    return tostring(value)
  elseif vtype == "string" then
    return '"' .. escape(value) .. '"'
  elseif vtype == "table" then
    return M.encode(value)
  else
    return '"' .. escape(tostring(value)) .. '"'
  end
end

function M.encode(tbl)
  if type(tbl) ~= "table" then
    return encode_value(tbl)
  end
  
  -- Check if it's an array (all numeric keys)
  local isArray = true
  local maxIndex = 0
  for k, _ in pairs(tbl) do
    if type(k) ~= "number" then
      isArray = false
      break
    end
    if k > maxIndex then
      maxIndex = k
    end
  end
  
  if isArray then
    -- Encode as array
    local parts = {}
    for i = 1, maxIndex do
      table.insert(parts, encode_value(tbl[i]))
    end
    return "[" .. table.concat(parts, ",") .. "]"
  else
    -- Encode as object
    local parts = {}
    for k, v in pairs(tbl) do
      if type(k) == "string" then
        table.insert(parts, '"' .. escape(k) .. '":' .. encode_value(v))
      end
    end
    return "{" .. table.concat(parts, ",") .. "}"
  end
end

return M
