import { parseAerospaceKeybindings, AerospaceKeybinding } from './parseAerospace';
import * as fs from 'fs';
import * as pathUtils from './pathUtils';

// Mock the fs module and pathUtils
jest.mock('fs');
jest.mock('./pathUtils');

describe('parseAerospaceKeybindings', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should parse valid aerospace config with keybindings', async () => {
    const validConfig = `
[mode.main.binding]
alt-1 = "workspace 1"
alt-2 = "workspace 2"
alt-h = "focus left"
`;

    const mockPath = '/home/user/.config/aerospace/aerospace.toml';
    (pathUtils.expandHomePath as jest.Mock).mockReturnValue(mockPath);
    (fs.existsSync as jest.Mock).mockReturnValue(true);
    (fs.readFileSync as jest.Mock).mockReturnValue(validConfig);

    const result = await parseAerospaceKeybindings();

    expect(result).toBeDefined();
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
    expect(result[0]).toHaveProperty('key');
    expect(result[0]).toHaveProperty('command');
  });

  it('should return empty array when config file does not exist', async () => {
    const mockPath = '/home/user/.config/aerospace/aerospace.toml';
    (pathUtils.expandHomePath as jest.Mock).mockReturnValue(mockPath);
    (fs.existsSync as jest.Mock).mockReturnValue(false);

    const result = await parseAerospaceKeybindings();

    expect(result).toEqual([]);
  });

  it('should return empty array on parsing error', async () => {
    const mockPath = '/home/user/.config/aerospace/aerospace.toml';
    (pathUtils.expandHomePath as jest.Mock).mockReturnValue(mockPath);
    (fs.existsSync as jest.Mock).mockReturnValue(true);
    (fs.readFileSync as jest.Mock).mockImplementation(() => {
      throw new Error('File read error');
    });

    const result = await parseAerospaceKeybindings();

    expect(result).toEqual([]);
  });

  it('should handle config with empty bindings section', async () => {
    const emptyConfig = `
[mode.main.binding]
`;

    const mockPath = '/home/user/.config/aerospace/aerospace.toml';
    (pathUtils.expandHomePath as jest.Mock).mockReturnValue(mockPath);
    (fs.existsSync as jest.Mock).mockReturnValue(true);
    (fs.readFileSync as jest.Mock).mockReturnValue(emptyConfig);

    const result = await parseAerospaceKeybindings();

    expect(result).toEqual([]);
  });

  it('should handle config with missing mode.main.binding section', async () => {
    const configWithoutBinding = `
[mode.main]
binding_mode = "main"
`;

    const mockPath = '/home/user/.config/aerospace/aerospace.toml';
    (pathUtils.expandHomePath as jest.Mock).mockReturnValue(mockPath);
    (fs.existsSync as jest.Mock).mockReturnValue(true);
    (fs.readFileSync as jest.Mock).mockReturnValue(configWithoutBinding);

    const result = await parseAerospaceKeybindings();

    expect(result).toEqual([]);
  });

  it('should create proper AerospaceKeybinding objects', async () => {
    const validConfig = `
[mode.main.binding]
alt-1 = "workspace 1"
alt-2 = "workspace 2"
`;

    const mockPath = '/home/user/.config/aerospace/aerospace.toml';
    (pathUtils.expandHomePath as jest.Mock).mockReturnValue(mockPath);
    (fs.existsSync as jest.Mock).mockReturnValue(true);
    (fs.readFileSync as jest.Mock).mockReturnValue(validConfig);

    const result = await parseAerospaceKeybindings();

    expect(result.length).toBeGreaterThan(0);
    result.forEach((keybinding: AerospaceKeybinding) => {
      expect(keybinding.key).toBeDefined();
      expect(typeof keybinding.key).toBe('string');
      expect(keybinding.command).toBeDefined();
      expect(typeof keybinding.command).toBe('string');
      expect(keybinding.description).toBeDefined();
    });
  });

  it('should include description for each keybinding', async () => {
    const validConfig = `
[mode.main.binding]
alt-1 = "workspace 1"
`;

    const mockPath = '/home/user/.config/aerospace/aerospace.toml';
    (pathUtils.expandHomePath as jest.Mock).mockReturnValue(mockPath);
    (fs.existsSync as jest.Mock).mockReturnValue(true);
    (fs.readFileSync as jest.Mock).mockReturnValue(validConfig);

    const result = await parseAerospaceKeybindings();

    expect(result.length).toBeGreaterThan(0);
    expect(result[0].description).toContain('workspace 1');
  });
});
