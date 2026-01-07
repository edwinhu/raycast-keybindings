/**
 * E2E Fixture Management
 * 
 * Handles backup/restore of user configs during E2E testing.
 */

import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

/**
 * Get the backup directory path (unique per process)
 */
export function getBackupDir(): string {
  return path.join(os.tmpdir(), `raycast-e2e-backup-${process.pid}`);
}

/**
 * Get the Aerospace config path
 */
export function getAerospaceConfigPath(): string {
  return path.join(os.homedir(), '.config/aerospace/aerospace.toml');
}

/**
 * Get the fixtures directory path
 */
export function getFixturesDir(): string {
  return path.join(__dirname, '../fixtures');
}

/**
 * Setup test fixtures by backing up user configs and installing test data
 */
export async function setupFixtures(
  aerospaceConfigPath: string = getAerospaceConfigPath(),
  backupDir: string = getBackupDir(),
  fixturesDir: string = getFixturesDir()
): Promise<void> {
  // Create backup directory
  fs.mkdirSync(backupDir, { recursive: true });

  // Backup Aerospace config if it exists
  if (fs.existsSync(aerospaceConfigPath)) {
    console.log('📦 Backing up Aerospace config...');
    fs.copyFileSync(
      aerospaceConfigPath,
      path.join(backupDir, 'aerospace.toml')
    );
  }

  // Install test fixtures
  console.log('🔧 Installing test fixtures...');
  fs.mkdirSync(path.dirname(aerospaceConfigPath), { recursive: true });
  fs.copyFileSync(
    path.join(fixturesDir, 'aerospace-test.toml'),
    aerospaceConfigPath
  );

  console.log('✅ Fixtures installed successfully');
}

/**
 * Restore original user configs from backup
 */
export async function restoreConfigs(
  aerospaceConfigPath: string = getAerospaceConfigPath(),
  backupDir: string = getBackupDir()
): Promise<void> {
  console.log('🔄 Restoring original configs...');

  // Restore Aerospace config if backup exists
  const backupFile = path.join(backupDir, 'aerospace.toml');
  if (fs.existsSync(backupFile)) {
    fs.copyFileSync(backupFile, aerospaceConfigPath);
  }

  // Clean up backup directory
  if (fs.existsSync(backupDir)) {
    fs.rmSync(backupDir, { recursive: true, force: true });
  }

  console.log('✅ Configs restored successfully');
}
