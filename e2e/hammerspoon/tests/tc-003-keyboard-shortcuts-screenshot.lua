-- TC-003: Open the Raycast keyboard shortcuts list, scroll to the bottom, and capture a screenshot

local assert = require("assert")
local raycast = require("raycast")
local fs = hs.fs

local M = {}

local function ensureDir(dir)
  local attr = fs.attributes(dir)
  if attr and attr.mode == "directory" then
    return true
  end
  return fs.mkdir(dir)
end

function M.run()
  -- Ensure Raycast is running and focused
  if not raycast.isRunning() then
    assert.assertTrue(raycast.launch(), "Raycast should launch")
  else
    raycast.focus()
  end

  -- Open our command and render the list
  raycast.openKeybindingsCommand()

  -- Scroll to the bottom of the list
  raycast.scrollToBottom(60)

  -- Prepare output path
  local tmpDir = os.getenv("HOME") .. "/tmp"
  assert.assertTrue(ensureDir(tmpDir), "tmp dir should exist or be creatable")
  local screenshotPath = tmpDir .. "/raycast-keybindings-shortcuts.png"

  local saved = raycast.screenshotRaycast(screenshotPath)
  assert.assertNotNil(saved, "screenshot should be saved")

  local attrs = fs.attributes(screenshotPath)
  assert.assertNotNil(attrs, "screenshot file should exist")
  assert.assertTrue(attrs.size > 0, "screenshot file should not be empty")

  print("Screenshot saved to: " .. screenshotPath)
  return true
end

return M
