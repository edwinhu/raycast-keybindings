import { getRaycastKeybindings, RaycastKeybinding } from './getRaycastKeybindings';
import * as fs from 'fs';
import * as pathUtils from './pathUtils';

jest.mock('fs');
jest.mock('./pathUtils');

describe('getRaycastKeybindings', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return empty array if settings file does not exist', async () => {
    (pathUtils.expandHomePath as jest.Mock).mockReturnValue(
      '/home/user/.config/raycast/raycast-settings.json'
    );
    (fs.existsSync as jest.Mock).mockReturnValue(false);

    const result = await getRaycastKeybindings();

    expect(result).toEqual([]);
  });

  it('should parse Raycast hotkeys from settings file', async () => {
    const settingsPath = '/home/user/.config/raycast/raycast-settings.json';
    const mockSettings = JSON.stringify({
      builtin_package_rootSearch: {
        rootSearch: [
          {
            key: 'builtin_command_calculator',
            type: 'command',
            hotkey: 'Shift-Control-Option-Command-18',
            searchTerms: 'calc',
          },
          {
            key: 'builtin_command_fileSearch',
            type: 'command',
            hotkey: 'Shift-Control-Option-Command-19',
            searchTerms: 'file,search',
          },
          {
            key: 'com.apple.finder',
            type: 'systemApp',
            hotkey: 'Shift-Control-Option-Command-5',
            path: '/System/Library/CoreServices/Finder.app',
          },
        ],
      },
    });

    (pathUtils.expandHomePath as jest.Mock).mockReturnValue(settingsPath);
    (fs.existsSync as jest.Mock).mockReturnValue(true);
    (fs.readFileSync as jest.Mock).mockReturnValue(mockSettings);

    const result = await getRaycastKeybindings();

    expect(result.length).toBe(3);
    expect(result).toContainEqual(
      expect.objectContaining({
        command: 'calculator',
      })
    );
    expect(result).toContainEqual(
      expect.objectContaining({
        command: 'Finder.app',
        description: 'systemApp',
      })
    );
  });

  it('should create proper RaycastKeybinding objects', async () => {
    const mockSettings = JSON.stringify({
      builtin_package_rootSearch: {
        rootSearch: [
          {
            key: 'builtin_command_test',
            type: 'command',
            hotkey: 'Shift-Control-Option-Command-0',
            searchTerms: 'test',
          },
        ],
      },
    });

    (pathUtils.expandHomePath as jest.Mock).mockReturnValue(
      '/home/user/.config/raycast/raycast-settings.json'
    );
    (fs.existsSync as jest.Mock).mockReturnValue(true);
    (fs.readFileSync as jest.Mock).mockReturnValue(mockSettings);

    const result = await getRaycastKeybindings();

    expect(result.length).toBeGreaterThan(0);
    result.forEach((keybinding: RaycastKeybinding) => {
      expect(keybinding.key).toBeDefined();
      expect(typeof keybinding.key).toBe('string');
      expect(keybinding.command).toBeDefined();
      expect(typeof keybinding.command).toBe('string');
      expect(keybinding.description).toBeDefined();
      expect(typeof keybinding.description).toBe('string');
    });
  });

  it('should handle commands without descriptions', async () => {
    const mockSettings = JSON.stringify({
      builtin_package_rootSearch: {
        rootSearch: [
          {
            key: 'builtin_command_test',
            type: 'command',
            hotkey: 'Control-Option-Command-36',
            searchTerms: 'test',
          },
        ],
      },
    });

    (pathUtils.expandHomePath as jest.Mock).mockReturnValue(
      '/home/user/.config/raycast/raycast-settings.json'
    );
    (fs.existsSync as jest.Mock).mockReturnValue(true);
    (fs.readFileSync as jest.Mock).mockReturnValue(mockSettings);

    const result = await getRaycastKeybindings();

    expect(result.length).toBeGreaterThan(0);
    expect(result[0].description).toBeDefined();
  });

  it('should handle JSON parse errors gracefully', async () => {
    (pathUtils.expandHomePath as jest.Mock).mockReturnValue(
      '/home/user/.config/raycast/raycast-settings.json'
    );
    (fs.existsSync as jest.Mock).mockReturnValue(true);
    (fs.readFileSync as jest.Mock).mockReturnValue('{ invalid json }');

    const result = await getRaycastKeybindings();

    expect(result).toEqual([]);
  });

  it('should filter out non-command hotkeys', async () => {
    const mockSettings = JSON.stringify({
      builtin_package_rootSearch: {
        rootSearch: [
          {
            key: 'builtin_command_valid',
            type: 'command',
            hotkey: 'Shift-Control-Option-Command-0',
          },
          {
            key: 'com.some.app',
            type: 'systemApp',
            hotkey: 'Shift-Control-Option-Command-1',
          },
          {
            key: 'com.some.other',
            type: 'settingsExtension',
            hotkey: 'Shift-Control-Option-Command-2',
          },
        ],
      },
    });

    (pathUtils.expandHomePath as jest.Mock).mockReturnValue(
      '/home/user/.config/raycast/raycast-settings.json'
    );
    (fs.existsSync as jest.Mock).mockReturnValue(true);
    (fs.readFileSync as jest.Mock).mockReturnValue(mockSettings);

    const result = await getRaycastKeybindings();

    expect(result.length).toBe(1);
    expect(result[0].command).toBe('valid');
  });
});
