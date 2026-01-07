# Quick Start Guide

## Installation Steps

### 1. Install Dependencies
```bash
cd ~/projects/raycast-keybindings
npm install
```

### 2. Start Development Mode
```bash
npm run dev
```

This will make the extension available in Raycast immediately. You'll see output like:
```
✓ Built "raycast-keybindings"
✓ Installed "raycast-keybindings" to Raycast
```

### 3. Use the Extension
- Open Raycast: `Cmd+Space`
- Search for "Search Keybindings"
- The extension will open with your keybindings

## First Run Tips

1. **If you don't see any keybindings:**
   - Make sure Aerospace is installed and configured
   - Check that `~/.config/aerospace/aerospace.toml` exists
   - Verify the file has a `[mode.main.binding]` section

2. **Expected behavior:**
   - Aerospace keybindings appear in a "Aerospace" section
   - Raycast commands appear in a "Raycast" section
   - You can search across both sections

3. **Copy actions:**
   - Press `Enter` on any keybinding to see copy options
   - Different options let you copy the key, command, or both

## Next Steps

### To Publish the Extension
```bash
npm run build
npm run publish
```

### To Stop Development Mode
Press `Ctrl+C` in the terminal running `npm run dev`

### To Debug Issues
Check the console output in the development terminal for error messages. If parsing fails, you'll see helpful error messages about what went wrong.

## Verify Setup

Test that everything is working:

1. Run `npm run dev`
2. Open Raycast with `Cmd+Space`
3. Type "Search Keybindings"
4. You should see the command in the list
5. Press Enter to open it
6. You should see at least "Raycast" section (Aerospace is optional if not installed)

## File Locations

The extension reads from:
- **Aerospace config**: `~/.config/aerospace/aerospace.toml`
- **Raycast extensions**: `~/.config/raycast/extensions/`

If these directories don't exist, the extension will skip them gracefully and show what it can find.

## Troubleshooting

### "Command not found: npm"
- Make sure Node.js is installed: `node --version`
- If not installed, install via Homebrew: `brew install node`

### "Cannot find module '@iarna/toml'"
- Run `npm install` again
- Delete `node_modules` folder and reinstall: `rm -rf node_modules && npm install`

### No keybindings appear
- Check if files exist:
  ```bash
  ls ~/.config/aerospace/aerospace.toml
  ls ~/.config/raycast/extensions/
  ```
- The Raycast section should always appear if Raycast is installed
- The Aerospace section only appears if the config file exists

### TypeScript/Build errors
- Make sure all files are saved
- Try: `npm run lint` to see what needs fixing
- Restart dev mode: stop with `Ctrl+C` and run `npm run dev` again
