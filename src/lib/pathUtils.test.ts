import { expandHomePath } from './pathUtils';
import * as os from 'os';
import * as path from 'path';

describe('expandHomePath', () => {
  it('should expand tilde to home directory', () => {
    const result = expandHomePath('~/.config/aerospace');
    const expected = path.join(os.homedir(), '.config/aerospace');
    
    expect(result).toBe(expected);
  });

  it('should handle paths without tilde', () => {
    const inputPath = '/absolute/path/to/file';
    const result = expandHomePath(inputPath);
    
    expect(result).toBe(inputPath);
  });

  it('should expand just tilde', () => {
    const result = expandHomePath('~');
    
    expect(result).toBe(os.homedir());
  });

  it('should handle nested home paths', () => {
    const result = expandHomePath('~/.config/raycast/extensions');
    const expected = path.join(os.homedir(), '.config/raycast/extensions');
    
    expect(result).toBe(expected);
  });

  it('should not double-expand paths', () => {
    const inputPath = '/Users/testuser/.config';
    const result = expandHomePath(inputPath);
    
    expect(result).toBe(inputPath);
  });
});
