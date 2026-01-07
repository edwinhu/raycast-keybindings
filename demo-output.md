# Raycast Keybindings - Output Format

With the latest update, here's what your Raycast keybindings will look like in the extension:

## Hyper Key Format (Shift+Control+Option+Command)

| App | Hotkey |
|-----|--------|
| Beeper Desktop | Hyper+P |
| Bitwarden | Hyper+P |
| Dia | Hyper+B |
| ForkLift | Hyper+F |
| Morgen | Hyper+C |
| Neovide | Hyper+N |
| Obsidian | Hyper+O |
| Reader | Hyper+R |
| Superhuman | Hyper+E |
| Typora | Hyper+E |

## Other Modifier Combinations

| App | Hotkey | Format |
|-----|--------|--------|
| WezTerm | Control-Option-Command-36 | Ctrl+Opt+Cmd+Return |

## Key Mapping Reference

The numeric codes at the end of hotkey strings are mapped to key names:
- 3 → F
- 5 → P  
- 8 → C
- 11 → B
- 13 → E
- 14 → E
- 15 → R
- 31 → O
- 35 → P
- 36 → Return
- 45 → N

## Hotkey Detection Logic

✅ Shows ALL item types with hotkeys:
- systemApp (applications)
- quicklink (custom links)
- command (Raycast commands)
- nodeCommand (node-based commands)
- and others

✅ Special handling for Hyper Key:
- When all four modifiers (Shift, Control, Option, Command) are present, displays as `Hyper+KEY`
- Reduces verbose output while maintaining clarity

✅ Human-readable format:
- Key codes converted to readable names (35 → P, 11 → B, etc.)
- Modifiers abbreviated: Shift, Ctrl, Opt, Cmd
- Format: `Modifier+Modifier+KEY` or `Hyper+KEY`
