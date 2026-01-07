import * as fs from "fs";
import * as TOML from "@iarna/toml";
import { expandHomePath } from "./pathUtils";

export interface AerospaceKeybinding {
  key: string;
  command: string;
  description?: string;
}

export async function parseAerospaceKeybindings(): Promise<AerospaceKeybinding[]> {
  try {
    const aerospaceConfigPath = expandHomePath("~/.config/aerospace/aerospace.toml");

    if (!fs.existsSync(aerospaceConfigPath)) {
      console.warn(`Aerospace config not found at ${aerospaceConfigPath}`);
      return [];
    }

    const fileContent = fs.readFileSync(aerospaceConfigPath, "utf-8");
    const config = TOML.parse(fileContent) as Record<string, any>;

    const keybindings: AerospaceKeybinding[] = [];

    // Parse [mode.main.binding] section
    if (config.mode?.main?.binding) {
      const bindings = config.mode.main.binding as Record<string, any>;
      for (const [key, value] of Object.entries(bindings)) {
        if (typeof value === "string") {
          keybindings.push({
            key,
            command: value,
            description: `Aerospace: ${value}`,
          });
        }
      }
    }

    return keybindings;
  } catch (error) {
    console.error("Error parsing Aerospace config:", error);
    return [];
  }
}
