# Raycast Keybindings Extension

Search and manage keybindings from both Raycast and Aerospace in one convenient place.

## Features

- 🔍 **Searchable Interface**: Find keybindings by command name or key combination
- 🪟 **Aerospace Integration**: Parse keybindings from `~/.config/aerospace/aerospace.toml`
- 🎯 **Raycast Commands**: Extract commands from installed Raycast extensions
- 📋 **Copy Actions**: Quickly copy keybindings, keys, or command names to clipboard
- 🎨 **Clean UI**: Organized in sections by source (Aerospace/Raycast)
- ⚠️ **Error Handling**: Gracefully handles missing files and parsing errors

## Prerequisites

- Raycast installed and running
- macOS (since Aerospace and Raycast are macOS-only)
- (Optional) Aerospace window manager configured with keybindings

## Installation

### Option 1: Development Mode (Recommended for Testing)

1. Navigate to the extension directory:
   ```bash
   cd ~/projects/raycast-keybindings
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start development mode:
   ```bash
   npm run dev
   ```

4. In Raycast, press `Cmd+K` and search for "Search Keybindings" to see it in action

### Option 2: Build and Install

1. Build the extension:
   ```bash
   npm run build
   ```

2. The built extension will be in the `dist` folder

3. Import it into Raycast using the extension manager

## File Structure

```
raycast-keybindings/
├── src/
│   ├── index.tsx              # Main component with List UI
│   ├── lib/
│   │   ├── parseAerospace.ts  # TOML parser for Aerospace config
│   │   └── getRaycastKeybindings.ts  # Raycast keybindings extractor
├── package.json               # Dependencies and scripts
├── tsconfig.json             # TypeScript configuration
├── .eslintrc.json            # Linting rules
├── .gitignore
└── README.md
```

## How It Works

### Aerospace Keybindings

The extension reads `~/.config/aerospace/aerospace.toml` and extracts keybindings from the `[mode.main.binding]` section. Each keybinding is displayed with:
- **Key combination** (e.g., `alt-k`, `cmd-j`)
- **Command** (e.g., `focus-monitor-0`, `workspace-1`)

### Raycast Keybindings

The extension scans `~/.config/raycast/extensions/` for installed extensions and reads their `manifest.json` files to extract available commands.

## Usage

1. Open Raycast (`Cmd+Space` by default)
2. Search for "Search Keybindings"
3. Type to filter by command name or key combination
4. Use arrow keys to navigate
5. Press `Enter` to select an item and see available actions:
   - **Aerospace**: Copy full keybinding, copy key only, or copy command only
   - **Raycast**: Copy command name or command title

## Actions

For each keybinding, you can:
- **Copy to Clipboard**: Copy the full keybinding information
- **Copy Key/Command**: Copy individual components
- **Reload**: Refresh keybindings from disk

## Troubleshooting

### No keybindings found

- Make sure your Aerospace config exists at `~/.config/aerospace/aerospace.toml`
- Verify the config has a `[mode.main.binding]` section with keybindings
- Check that Raycast extensions directory exists at `~/.config/raycast/extensions/`

### TOML parsing errors

- Ensure your `aerospace.toml` is valid TOML
- Check for syntax errors in the config file
- The extension logs errors to the console; enable Raycast debug mode for details

### Missing imports

Run `npm install` to ensure all dependencies are installed:
```bash
npm install
```

## Development

### Building

```bash
npm run build
```

### Linting

```bash
npm run lint
```

### Dependencies

- `@raycast/api`: Raycast extension API
- `@iarna/toml`: TOML parser for Aerospace config
- `react`: UI framework

## License

MIT

## Contributing

Feel free to submit issues and enhancement requests!
