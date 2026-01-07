# Installation & Testing Guide

## Overview

Your Raycast Keybindings extension is ready at: `~/projects/raycast-keybindings/`

The extension provides:
✅ Searchable list of Aerospace keybindings from `~/.config/aerospace/aerospace.toml`
✅ Raycast commands from installed extensions
✅ Quick copy-to-clipboard actions
✅ Clean, organized UI with sections
✅ Error handling for missing files

## Installation

### Step 1: Install Dependencies

```bash
cd ~/projects/raycast-keybindings
npm install
```

This will install:
- `@raycast/api` - Raycast extension framework
- `@iarna/toml` - TOML parser for Aerospace config
- `react` - UI library
- TypeScript and ESLint for development

### Step 2: Start Development Mode

```bash
npm run dev
```

You should see output like:
```
✓ Built "raycast-keybindings"
✓ Installed "raycast-keybindings" to Raycast
```

The extension is now available in Raycast and hot-reloads as you make changes.

### Step 3: Launch in Raycast

1. Open Raycast: `Cmd+Space` (or your configured hotkey)
2. Type "Search Keybindings"
3. Press Enter to launch the extension

## What You'll See

### First Time Setup

**If you have Aerospace installed:**
- A section labeled "Aerospace" with your keybindings
- Each keybinding shows: Command name (title) and Key combination (subtitle)

**Raycast section:**
- A section showing available Raycast commands
- Commands from your installed extensions

**If Raycast config doesn't exist:**
- You'll see an error message with helpful guidance
- The extension gracefully handles missing files

### Using the Extension

1. **Search**: Start typing to filter keybindings
   - Search works on command names, descriptions, and keys

2. **Select**: Arrow keys to navigate, Enter to select

3. **Copy**: Available actions depend on the keybinding source:
   - **Aerospace**: Copy key combo, command, or both
   - **Raycast**: Copy command name or title

## Testing Scenarios

### Scenario 1: Has Aerospace Installed
```bash
# Check if Aerospace config exists
cat ~/.config/aerospace/aerospace.toml
```

Expected: You'll see an "Aerospace" section with keybindings

### Scenario 2: No Aerospace Config
If `~/.config/aerospace/aerospace.toml` doesn't exist:
- Raycast section still loads
- No error, just no Aerospace section
- Graceful fallback handling

### Scenario 3: Test Copy Functions

1. Open the extension
2. Select any keybinding
3. Press Enter to see actions
4. Select "Copy Keybinding" or similar
5. Paste somewhere (Cmd+V) to verify it copied

### Scenario 4: Search Functionality

1. Type a partial command name (e.g., "workspace")
2. Results should filter in real-time
3. Try searching by key (e.g., "cmd")

## Development Commands

```bash
# Start development with hot-reload
npm run dev

# Build for production
npm run build

# Lint code for errors
npm run lint

# Publish to Raycast store
npm run publish

# Stop development mode
# Press Ctrl+C in the terminal
```

## Project Structure

```
~/projects/raycast-keybindings/
├── src/
│   ├── index.tsx                      # Main Raycast command UI
│   └── lib/
│       ├── parseAerospace.ts          # TOML parser for aerospace.toml
│       └── getRaycastKeybindings.ts   # Raycast extensions scanner
├── package.json                        # Dependencies & scripts
├── tsconfig.json                       # TypeScript config
├── .eslintrc.json                     # Linting rules
├── README.md                           # Full documentation
├── QUICKSTART.md                       # Quick start guide
└── INSTALL.md                          # This file
```

## File Locations

The extension reads from these standard macOS paths:

```
~/.config/aerospace/aerospace.toml          # Aerospace keybindings
~/.config/raycast/extensions/*/manifest.json  # Raycast commands
```

Both are optional - the extension works with either one.

## Troubleshooting

### Issue: npm: command not found

**Solution**: Install Node.js
```bash
brew install node
```

### Issue: No keybindings appear

Check if source files exist:
```bash
# Check Aerospace config
ls ~/.config/aerospace/aerospace.toml

# Check Raycast extensions
ls ~/.config/raycast/extensions/
```

### Issue: TOML parsing errors

Verify `aerospace.toml` is valid:
```bash
# Install TOML validator
npm install -g toml

# Check syntax
toml ~/.config/aerospace/aerospace.toml
```

### Issue: TypeScript errors

Rebuild the project:
```bash
rm -rf node_modules
npm install
npm run dev
```

### Issue: Extension doesn't appear in Raycast

Make sure dev mode is running:
```bash
# In the project directory
npm run dev
```

Then in Raycast (`Cmd+Space`):
- Search for "Search Keybindings"
- If not found, restart Raycast: `Cmd+Shift+Enter` then "Restart Raycast"

## Advanced: Debugging

To see detailed logs:

1. Enable Raycast debug mode:
   - Open Raycast Preferences (`Cmd+,`)
   - Enable "Debug" mode

2. Run in development with logging:
   ```bash
   npm run dev
   ```

3. The terminal will show detailed logs of what the extension is doing

## Next Steps

### Customize the Extension

Edit `src/index.tsx` to:
- Change colors and styling
- Add more actions
- Filter or sort differently
- Add keyboard shortcuts

### Publish to Raycast Store

Once satisfied:
```bash
npm run build
npm run publish
```

### Share with Others

Create a GitHub repository:
```bash
cd ~/projects/raycast-keybindings
git init
git add .
git commit -m "Initial commit: Raycast keybindings extension"
git remote add origin https://github.com/yourusername/raycast-keybindings
git push -u origin main
```

## Support

For Raycast API documentation: https://developers.raycast.com/
For extension development help: https://developers.raycast.com/guide

---

**Ready to go!** 🚀

Run `npm install` then `npm run dev` in `~/projects/raycast-keybindings/` to get started.
