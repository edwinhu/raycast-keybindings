import * as fs from "fs";
import { expandHomePath } from "./pathUtils";

export interface RaycastKeybinding {
  key: string;
  command: string;
  description: string;
}

interface RaycastSettings {
  builtin_package_rootSearch?: {
    rootSearch?: Array<{
      key: string;
      type: string;
      hotkey?: string;
      path?: string;
      searchTerms?: string;
      [key: string]: unknown;
    }>;
  };
}

/**
 * Convert Raycast hotkey format (e.g., "Shift-Control-Option-Command-35") to readable format
 * The number at the end is a key code that maps to a specific key
 * Shift+Control+Option+Command is the macOS "Hyper" key modifier
 */
function formatRaycastHotkey(hotkeyString: string): string {
  // Map Raycast key codes to key names
  // Full list: https://developer.apple.com/documentation/appkit/nsevent/specialkeycodes
  const keyCodeMap: Record<number, string> = {
    0: "A",
    1: "S",
    2: "D",
    3: "F",
    4: "H",
    5: "G",
    6: "Z",
    7: "X",
    8: "C",
    9: "V",
    11: "B",
    12: "Q",
    13: "W",
    14: "E",
    15: "R",
    16: "Y",
    17: "T",
    18: "1",
    19: "2",
    20: "3",
    21: "4",
    22: "6",
    23: "5",
    24: "=",
    25: "9",
    26: "7",
    27: "-",
    28: "8",
    29: "0",
    30: "]",
    31: "O",
    32: "U",
    33: "[",
    34: "I",
    35: "P",
    36: "Return",
    37: "L",
    38: "J",
    39: "'",
    40: "K",
    41: ";",
    42: "\\",
    43: ",",
    44: "/",
    45: "N",
    46: "M",
    47: ".",
    49: "Space",
    50: "`",
    51: "Backspace",
    53: "Escape",
    65: "Decimal",
    67: "*",
    69: "+",
    71: "Clear",
    75: "/",
    76: "Enter",
    78: "-",
    81: "=",
    82: "0",
    83: "1",
    84: "2",
    85: "3",
    86: "4",
    87: "5",
    88: "6",
    89: "7",
    91: "8",
    92: "9",
    96: "F5",
    97: "F6",
    98: "F7",
    99: "F3",
    100: "F8",
    101: "F9",
    103: "F11",
    105: "F13",
    106: "F16",
    107: "F14",
    109: "F10",
    111: "F12",
    113: "F15",
    114: "Help",
    115: "Home",
    116: "PageUp",
    117: "Delete",
    118: "F4",
    119: "End",
    120: "F2",
    121: "PageDown",
    122: "F1",
    123: "LeftArrow",
    124: "RightArrow",
    125: "DownArrow",
    126: "UpArrow",
  };

  const parts = hotkeyString.split("-");
  const keyCode = parseInt(parts[parts.length - 1], 10);
  const keyName = keyCodeMap[keyCode] || parts[parts.length - 1];

  // Check if this is the Hyper key (Shift+Control+Option+Command)
  const hasShift = parts.includes("Shift");
  const hasControl = parts.includes("Control");
  const hasOption = parts.includes("Option");
  const hasCommand = parts.includes("Command");

  if (hasShift && hasControl && hasOption && hasCommand) {
    // This is the Hyper key modifier
    return `Hyper+${keyName}`;
  }

  // Build the hotkey string in standard format
  const modifiers: string[] = [];
  if (hasShift) modifiers.push("Shift");
  if (hasControl) modifiers.push("Ctrl");
  if (hasOption) modifiers.push("Opt");
  if (hasCommand) modifiers.push("Cmd");

  return modifiers.length > 0 ? `${modifiers.join("+")}+${keyName}` : keyName;
}

export async function getRaycastKeybindings(): Promise<RaycastKeybinding[]> {
  try {
    const settingsPath = expandHomePath("~/.config/raycast/raycast-settings.json");

    if (!fs.existsSync(settingsPath)) {
      return [];
    }

    const settingsContent = fs.readFileSync(settingsPath, "utf-8");
    const settings: RaycastSettings = JSON.parse(settingsContent);

    // Extract hotkeys from rootSearch
    const hotkeys: RaycastKeybinding[] = [];
    const rootSearchItems = settings.builtin_package_rootSearch?.rootSearch || [];

    for (const item of rootSearchItems) {
      if (item.hotkey) {
        // Extract display name based on type
        const itemKey = item.key as string;
        let displayName = itemKey;

        // Format display names based on type
        if (item.type === "command") {
          // Remove the "builtin_command_" prefix for display
          displayName = itemKey.replace("builtin_command_", "");
        } else if (item.type === "systemApp") {
          // Use the app name from path if available, otherwise use key
          const path = item.path as string | undefined;
          if (path) {
            displayName = path.split("/").pop()?.replace(".app", "") || itemKey;
          }
        } else if (item.type === "quicklink") {
          // Remove the "raycastQuicklink_" prefix for display
          displayName = itemKey.replace("raycastQuicklink_", "");
        }

        hotkeys.push({
          key: formatRaycastHotkey(item.hotkey),
          command: displayName,
          description: `${item.type}`, // Show the type as description
        });
      }
    }

    return hotkeys;
  } catch (error) {
    console.error("Error getting Raycast keybindings:", error);
    return [];
  }
}
