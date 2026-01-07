/**
 * E2E Fixture Management Tests
 * 
 * Tests the backup/restore functionality for user configs during E2E testing.
 */

import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { setupFixtures, restoreConfigs } from './fixtures';

describe('E2E Fixture Management', () => {
  const testBackupDir = path.join(os.tmpdir(), `raycast-e2e-test-${Date.now()}`);
  const testConfigDir = path.join(testBackupDir, 'test-home', '.config', 'aerospace');
  const testAerospaceConfig = path.join(testConfigDir, 'aerospace.toml');
  const testFixturesDir = path.join(__dirname, '../fixtures');

  beforeEach(() => {
    // Create test directory structure
    fs.mkdirSync(testConfigDir, { recursive: true });
    
    // Create a mock user config
    fs.writeFileSync(
      testAerospaceConfig,
      '# Original user config\n[mode.main.binding]\nalt-test = "test"'
    );
  });

  afterEach(() => {
    // Clean up test directory
    if (fs.existsSync(testBackupDir)) {
      fs.rmSync(testBackupDir, { recursive: true, force: true });
    }
  });

  describe('setupFixtures', () => {
    it('should backup existing Aerospace config', async () => {
      const backupDir = path.join(testBackupDir, 'backup');
      
      await setupFixtures(testAerospaceConfig, backupDir, testFixturesDir);

      const backupFile = path.join(backupDir, 'aerospace.toml');
      expect(fs.existsSync(backupFile)).toBe(true);
      
      const backupContent = fs.readFileSync(backupFile, 'utf-8');
      expect(backupContent).toContain('Original user config');
    });

    it('should install test fixture as Aerospace config', async () => {
      const backupDir = path.join(testBackupDir, 'backup');
      
      await setupFixtures(testAerospaceConfig, backupDir, testFixturesDir);

      expect(fs.existsSync(testAerospaceConfig)).toBe(true);
      
      const configContent = fs.readFileSync(testAerospaceConfig, 'utf-8');
      expect(configContent).toContain('E2E test fixture');
      expect(configContent).not.toContain('Original user config');
    });

    it('should handle missing Aerospace config gracefully', async () => {
      // Remove the config file
      fs.unlinkSync(testAerospaceConfig);
      
      const backupDir = path.join(testBackupDir, 'backup');

      await expect(setupFixtures(testAerospaceConfig, backupDir, testFixturesDir)).resolves.not.toThrow();
      
      expect(fs.existsSync(testAerospaceConfig)).toBe(true);
    });
  });

  describe('restoreConfigs', () => {
    it('should restore backed up Aerospace config', async () => {
      const backupDir = path.join(testBackupDir, 'backup');
      
      // Setup and then restore
      await setupFixtures(testAerospaceConfig, backupDir, testFixturesDir);
      await restoreConfigs(testAerospaceConfig, backupDir);

      const configContent = fs.readFileSync(testAerospaceConfig, 'utf-8');
      
      expect(configContent).toContain('Original user config');
      expect(configContent).not.toContain('E2E test fixture');
    });

    it('should clean up backup directory', async () => {
      const backupDir = path.join(testBackupDir, 'backup');
      
      await setupFixtures(testAerospaceConfig, backupDir, testFixturesDir);
      expect(fs.existsSync(backupDir)).toBe(true);
      
      await restoreConfigs(testAerospaceConfig, backupDir);
      expect(fs.existsSync(backupDir)).toBe(false);
    });

    it('should handle missing backup gracefully', async () => {
      const backupDir = path.join(testBackupDir, 'nonexistent-backup');
      
      // Don't call setupFixtures first
      await expect(restoreConfigs(testAerospaceConfig, backupDir)).resolves.not.toThrow();
    });
  });
});
