import { Action, ActionPanel, List, showToast, Toast } from "@raycast/api";
import { useState, useEffect } from "react";
import { parseAerospaceKeybindings } from "./lib/parseAerospace";
import { getRaycastKeybindings } from "./lib/getRaycastKeybindings";

interface Keybinding {
  id: string;
  key: string;
  command: string;
  description: string;
  source: "Aerospace" | "Raycast";
}

export default function SearchKeybindings() {
  const [keybindings, setKeybindings] = useState<Keybinding[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadKeybindings();
  }, []);

  async function loadKeybindings() {
    setIsLoading(true);
    setError(null);

    try {
      const [aerospaceBindings, raycastBindings] = await Promise.all([
        parseAerospaceKeybindings(),
        getRaycastKeybindings(),
      ]);

      const allKeybindings: Keybinding[] = [
        ...aerospaceBindings.map((binding, index) => ({
          id: `aerospace-${index}`,
          key: binding.key,
          command: binding.command,
          description: binding.description || binding.command,
          source: "Aerospace" as const,
        })),
        ...raycastBindings.map((binding, index) => ({
          id: `raycast-${index}`,
          key: binding.key,
          command: binding.command,
          description: binding.description,
          source: "Raycast" as const,
        })),
      ];

      // Sort by source, then by command
      allKeybindings.sort((a, b) => {
        if (a.source !== b.source) {
          return a.source.localeCompare(b.source);
        }
        return a.command.localeCompare(b.command);
      });

      setKeybindings(allKeybindings);

      if (allKeybindings.length === 0) {
        setError("No keybindings found. Make sure Aerospace config exists at ~/.config/aerospace/aerospace.toml");
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error occurred";
      setError(message);
      console.error("Error loading keybindings:", err);
    } finally {
      setIsLoading(false);
    }
  }

  if (error && keybindings.length === 0) {
    return (
      <List isLoading={isLoading}>
        <List.EmptyView
          title="Unable to Load Keybindings"
          description={error}
          icon="⚠️"
        />
      </List>
    );
  }

  if (keybindings.length === 0) {
    return (
      <List isLoading={isLoading}>
        <List.EmptyView
          title="No Keybindings Found"
          description="Make sure your configuration files exist and are properly formatted."
          icon="🔑"
        />
      </List>
    );
  }

  // Group keybindings by source
  const aerospaceBindings = keybindings.filter((kb) => kb.source === "Aerospace");
  const raycastBindings = keybindings.filter((kb) => kb.source === "Raycast");

  const aerospaceSection = aerospaceBindings.length > 0 ? (
    <List.Section title="Aerospace" subtitle={`${aerospaceBindings.length} keybindings`}>
      {aerospaceBindings.map((binding) => (
        <List.Item
          key={binding.id}
          title={binding.command}
          subtitle={binding.key}
          accessories={[
            {
              text: "Aerospace",
              tooltip: "Aerospace keybinding",
            },
          ]}
          actions={
            <ActionPanel>
              <Action.CopyToClipboard
                title="Copy Keybinding"
                content={`${binding.key} → ${binding.command}`}
                onCopy={() => showToast({
                  style: Toast.Style.Success,
                  title: "Copied!",
                  message: `${binding.key} → ${binding.command}`,
                })}
              />
              <Action.CopyToClipboard
                title="Copy Key Only"
                content={binding.key}
              />
              <Action.CopyToClipboard
                title="Copy Command Only"
                content={binding.command}
              />
            </ActionPanel>
          }
        />
      ))}
    </List.Section>
  ) : (
    <></>
  );

  const raycastSection = raycastBindings.length > 0 ? (
    <List.Section title="Raycast" subtitle={`${raycastBindings.length} keybindings`}>
      {raycastBindings.map((binding) => (
        <List.Item
          key={binding.id}
          title={binding.command}
          subtitle={binding.key}
          accessories={[
            {
              text: binding.description,
              tooltip: "Raycast item type",
            },
          ]}
          actions={
            <ActionPanel>
              <Action.CopyToClipboard
                title="Copy Hotkey"
                content={binding.key}
                onCopy={() => showToast({
                  style: Toast.Style.Success,
                  title: "Copied!",
                  message: binding.key,
                })}
              />
              <Action.CopyToClipboard
                title="Copy Command"
                content={binding.command}
              />
            </ActionPanel>
          }
        />
      ))}
    </List.Section>
  ) : (
    <></>
  );

  return (
    <List isLoading={isLoading} searchBarPlaceholder="Search keybindings by command or key...">
      {aerospaceSection}
      {raycastSection}
    </List>
  );
}
