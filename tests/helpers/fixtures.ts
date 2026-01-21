import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';

/**
 * Test fixture manager
 */
export class FixtureManager {
  private tempDirs: string[] = [];

  /**
   * Creates a temporary directory for testing
   */
  async createTempDir(): Promise<string> {
    const tempDir = path.join(os.tmpdir(), `nclean-test-${Date.now()}-${Math.random().toString(36).slice(2)}`);
    await fs.mkdir(tempDir, { recursive: true });
    this.tempDirs.push(tempDir);
    return tempDir;
  }

  /**
   * Creates a file in the specified directory
   */
  async createFile(dir: string, filePath: string, content: string = ''): Promise<void> {
    const fullPath = path.join(dir, filePath);
    const dirname = path.dirname(fullPath);
    await fs.mkdir(dirname, { recursive: true });
    await fs.writeFile(fullPath, content, 'utf-8');
  }

  /**
   * Creates a directory in the specified path
   */
  async createDir(dir: string, dirPath: string): Promise<void> {
    const fullPath = path.join(dir, dirPath);
    await fs.mkdir(fullPath, { recursive: true });
  }

  /**
   * Creates a package.json file
   */
  async createPackageJson(dir: string, content: Record<string, unknown>): Promise<void> {
    await this.createFile(dir, 'package.json', JSON.stringify(content, null, 2));
  }

  /**
   * Checks if a path exists
   */
  async exists(dir: string, targetPath: string): Promise<boolean> {
    const fullPath = path.join(dir, targetPath);
    try {
      await fs.access(fullPath);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Checks if a directory exists
   */
  async dirExists(dir: string, targetPath: string): Promise<boolean> {
    const fullPath = path.join(dir, targetPath);
    try {
      const stats = await fs.stat(fullPath);
      return stats.isDirectory();
    } catch {
      return false;
    }
  }

  /**
   * Cleans up all temporary directories
   */
  async cleanup(): Promise<void> {
    for (const dir of this.tempDirs) {
      try {
        await fs.rm(dir, { recursive: true, force: true });
      } catch {
        // Ignore cleanup errors
      }
    }
    this.tempDirs = [];
  }

  /**
   * Gets all temp directories
   */
  getTempDirs(): string[] {
    return [...this.tempDirs];
  }
}

/**
 * Global fixture instance
 */
export const fixtures = new FixtureManager();

/**
 * Cleanup after all tests
 */
export async function cleanupFixtures(): Promise<void> {
  await fixtures.cleanup();
}
