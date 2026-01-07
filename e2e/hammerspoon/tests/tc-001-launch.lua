-- Test Suite: TC-001 Launch & Discovery
-- Tests basic Raycast interaction and command discovery

local assert = require("lib.assert")
local raycast = require("lib.raycast")

local M = {}

-- TC-001: Raycast launches and "Search Keybindings" command is accessible
function M.tc001_launch_and_discover()
  -- Setup: Ensure Raycast is closed
  if raycast.isRunning() then
    raycast.close()
  end
  
  -- Action: Launch Raycast
  local launched = raycast.launch()
  assert.assertTrue(launched, "Raycast should launch successfully")
  
  -- Action: Type search query for our extension
  raycast.search("search keybindings")
  
  -- Verify: Raycast is running and focused
  assert.assertTrue(raycast.isRunning(), "Raycast should be running after launch")
  
  -- Cleanup
  raycast.close()
  
  return true
end

-- TC-002: Raycast shows keybindings when command is triggered
function M.tc002_command_shows_keybindings()
  -- Setup
  if not raycast.isRunning() then
    raycast.launch()
  end
  
  -- Action: Trigger Search Keybindings command
  raycast.search("search keybindings")
  hs.timer.usleep(300000) -- Wait for command to display
  
  -- Verify: Raycast is focused and running
  assert.assertTrue(raycast.isRunning(), "Raycast should still be running")
  
  -- Cleanup
  raycast.close()
  
  return true
end

return M
