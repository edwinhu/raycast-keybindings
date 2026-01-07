# Example Configurations

This file shows examples of what the extension expects to find.

## Aerospace Configuration Example

Your `~/.config/aerospace/aerospace.toml` should have a structure like this:

```toml
[mode.main.binding]
# Focus commands
alt-h = "focus-monitor-0"          # Focus monitor 1
alt-j = "focus-monitor-1"          # Focus monitor 2
alt-k = "focus-monitor-2"          # Focus monitor 3

# Window navigation
cmd-h = "focus-window-backward"
cmd-j = "focus-window-down"
cmd-k = "focus-window-up"
cmd-l = "focus-window-forward"

# Workspace navigation
alt-1 = "workspace-1"
alt-2 = "workspace-2"
alt-3 = "workspace-3"
alt-4 = "workspace-4"
alt-5 = "workspace-5"

# Window management
cmd-shift-h = "move-window-to-monitor-0"
cmd-shift-j = "move-window-to-monitor-1"
cmd-shift-k = "move-window-to-monitor-2"

# Layouts
alt-u = "layout floating"
alt-i = "layout tiling"

# Other common keybindings
alt-shift-q = "exec-and-forget /Applications/Raycast.app/Contents/MacOS/Raycast"
```

The extension parses the `[mode.main.binding]` section and displays each keybinding.

## Raycast Extension Manifest Example

When Raycast extensions are installed, they have a `manifest.json` file like:

```json
{
  "name": "example-extension",
  "title": "Example Extension",
  "description": "An example extension",
  "type": "module",
  "commands": [
    {
      "name": "open-google",
      "title": "Open Google",
      "description": "Opens Google in default browser",
      "mode": "no-view"
    },
    {
      "name": "search-docs",
      "title": "Search Documentation",
      "description": "Search through documentation",
      "mode": "view"
    }
  ]
}
```

The extension scans all installed extensions and extracts their commands.

## How the Extension Displays Them

### Aerospace Section
```
Aerospace (5 keybindings)
  focus-monitor-0                    alt-h
  focus-monitor-1                    alt-j
  focus-window-down                  cmd-j
  workspace-1                        alt-1
  layout floating                    alt-u
```

Select any item to see copy options:
- Copy Keybinding (key → command)
- Copy Key Only (just the key combo)
- Copy Command Only (just the command)

### Raycast Section
```
Raycast (3 keybindings)
  Open Google                        open-google
  Search Documentation               search-docs
  Example Command                    example-command
```

Select any item to see copy options:
- Copy Command Name
- Copy Title
- Reload Keybindings

## Searching

The search bar filters across:
- Command names
- Descriptions
- Key combinations (for Aerospace)

### Search Examples

| Search | Matches |
|--------|---------|
| `workspace` | All workspace-related commands |
| `cmd-` | All Cmd key combinations |
| `alt-1` | Specific keybinding |
| `focus` | All focus-related commands |
| `monitor` | Monitor switching commands |
| `layout` | Layout commands |

## Keyboard Shortcuts Within the Extension

| Key | Action |
|-----|--------|
| `↑/↓` | Navigate items |
| `Enter` | Show actions for selected item |
| `Cmd+C` | Quick copy (when in actions) |
| `Esc` | Close extension |

## Tips for Aerospace Configuration

Make your Aerospace keybindings easy to find:
- Use consistent prefixes (e.g., `alt-` for navigation)
- Give descriptive command names
- Group related commands together in the config file

Example organizational pattern:
```toml
[mode.main.binding]
# Monitor navigation
alt-h = "focus-monitor-0"
alt-j = "focus-monitor-1"

# Workspace navigation
alt-1 = "workspace-1"
alt-2 = "workspace-2"

# Window resizing
cmd-alt-h = "resize --width -50"
cmd-alt-j = "resize --height 50"
```

This makes keybindings easy to search and remember in the extension!

## Notes

- Both configuration files are optional
- The extension works with either one or both
- If a file is missing or invalid, the extension shows helpful error messages
- Configuration changes are picked up by running Raycast "Search Keybindings" again or using the Reload action
