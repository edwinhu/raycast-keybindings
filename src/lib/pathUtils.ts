import * as os from 'os';
import * as path from 'path';

/**
 * Expand tilde (~) in file paths to home directory
 */
export function expandHomePath(filePath: string): string {
  if (filePath.startsWith('~')) {
    return path.join(os.homedir(), filePath.slice(1));
  }
  return filePath;
}
