-- Raycast UI automation library for Hammerspoon
-- Provides functions to interact with the Raycast application via Accessibility API

local M = {}

-- Get Raycast app object
function M.getRaycastApp()
  return hs.application.find("Raycast")
end

-- Check if Raycast is running
function M.isRunning()
  local app = M.getRaycastApp()
  return app ~= nil and app:isRunning()
end

-- Launch Raycast
function M.launch()
  if not M.isRunning() then
    hs.application.launchOrFocus("Raycast")
    -- Wait for Raycast to launch
    local maxWait = 5
    local waited = 0
    while not M.isRunning() and waited < maxWait do
      hs.timer.usleep(100000) -- 100ms
      waited = waited + 0.1
    end
  end
  return M.isRunning()
end

-- Focus Raycast window
function M.focus()
  local app = M.getRaycastApp()
  if app then
    app:activate()
    return true
  end
  return false
end

-- Get Raycast's accessibility element (AXUIElement)
function M.getAXElement()
  local app = M.getRaycastApp()
  if not app then
    return nil
  end
  return app:getWindow()
end

-- Search for text in Raycast search bar
-- Simulates typing into the search field
function M.search(query)
  if not M.isRunning() then
    M.launch()
  end
  
  M.focus()
  hs.timer.usleep(200000) -- Wait for focus
  
  -- Clear existing search with Cmd+A, Delete
  hs.eventtap.keyStroke({"cmd"}, "a")
  hs.timer.usleep(50000)
  hs.eventtap.keyStroke({}, "delete")
  hs.timer.usleep(50000)
  
  -- Type the search query
  hs.eventtap.typeString(query, 10000) -- 10ms per character
  hs.timer.usleep(200000) -- Wait for search results to load
  
  return true
end

-- Get search results from Raycast using Accessibility API
function M.getSearchResults()
  local app = M.getRaycastApp()
  if not app then
    return {}
  end
  
  local results = {}
  
  -- Try to find the results list via Accessibility API
  -- This is a simplified version - real implementation would traverse AX hierarchy
  local windows = app:allWindows()
  if not windows or #windows == 0 then
    return results
  end
  
  -- For now, return empty (full implementation needs AX API)
  return results
end

-- Press enter key (selects first result)
function M.pressEnter()
  hs.eventtap.keyStroke({}, "return")
  hs.timer.usleep(200000)
  return true
end

-- Scroll down using mouse wheel events; steps controls total distance
function M.scrollToBottom(steps)
  steps = steps or 40
  for _ = 1, steps do
    hs.eventtap.event.newScrollEvent({ 0, -20 }, {}, "line"):post()
    hs.timer.usleep(40000)
  end
end

-- Capture a screenshot of the Raycast main window
-- Returns the saved path on success, nil on failure
function M.screenshotRaycast(path)
  local app = M.getRaycastApp()
  if not app then
    return nil
  end

  local win = app:mainWindow()
  if not win then
    return nil
  end

  local img = win:snapshot()
  if not img then
    return nil
  end

  local ok = img:saveToFile(path)
  if not ok then
    return nil
  end

  return path
end

-- Open the "Search Keybindings" Raycast command
-- Assumes Raycast is already running
function M.openKeybindingsCommand()
  M.focus()
  hs.timer.usleep(150000)
  M.search("search keybindings")
  hs.timer.usleep(200000)
  M.pressEnter()
  hs.timer.usleep(400000) -- wait for the command UI to render
end

-- Press escape to close Raycast
function M.close()
  hs.eventtap.keyStroke({}, "escape")
  hs.timer.usleep(200000)
  return true
end

-- Get focused application name (for verification)
function M.getFocusedApp()
  local app = hs.application.frontmostApplication()
  if app then
    return app:name()
  end
  return nil
end

-- Wait for Raycast to show (for testing)
function M.waitForRaycast(timeout)
  timeout = timeout or 5
  local elapsed = 0
  while not M.isRunning() and elapsed < timeout do
    hs.timer.usleep(100000)
    elapsed = elapsed + 0.1
  end
  return M.isRunning()
end

return M
