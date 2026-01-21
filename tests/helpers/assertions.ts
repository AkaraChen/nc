import fs from 'node:fs/promises';
import path from 'node:path';

/**
 * Asserts that a directory was deleted
 */
export async function assertDirDeleted(projectRoot: string, targetPath: string): Promise<void> {
  const fullPath = path.resolve(projectRoot, targetPath);
  try {
    await fs.access(fullPath);
    throw new Error(`Expected directory to be deleted, but it exists: ${targetPath}`);
  } catch (error) {
    if (error instanceof Error && error.message.includes('Expected directory to be deleted')) {
      throw error;
    }
    // fs.access threw - directory doesn't exist, which is what we want
  }
}

/**
 * Asserts that a directory still exists
 */
export async function assertDirExists(projectRoot: string, targetPath: string): Promise<void> {
  const fullPath = path.resolve(projectRoot, targetPath);
  try {
    const stats = await fs.stat(fullPath);
    if (!stats.isDirectory()) {
      throw new Error(`Path exists but is not a directory: ${targetPath}`);
    }
  } catch {
    throw new Error(`Expected directory to exist, but it doesn't: ${targetPath}`);
  }
}

/**
 * Asserts that a file was deleted
 */
export async function assertFileDeleted(projectRoot: string, targetPath: string): Promise<void> {
  const fullPath = path.resolve(projectRoot, targetPath);
  try {
    await fs.access(fullPath);
    throw new Error(`Expected file to be deleted, but it exists: ${targetPath}`);
  } catch (error) {
    if (error instanceof Error && error.message.includes('Expected file to be deleted')) {
      throw error;
    }
    // fs.access threw - file doesn't exist, which is what we want
  }
}

/**
 * Asserts that a file still exists
 */
export async function assertFileExists(projectRoot: string, targetPath: string): Promise<void> {
  const fullPath = path.resolve(projectRoot, targetPath);
  try {
    const stats = await fs.stat(fullPath);
    if (!stats.isFile()) {
      throw new Error(`Path exists but is not a file: ${targetPath}`);
    }
  } catch {
    throw new Error(`Expected file to exist, but it doesn't: ${targetPath}`);
  }
}

/**
 * Asserts dry-run behavior - nothing should be deleted
 */
export async function assertDryRunBehavior(
  beforeDirs: string[],
  beforeFiles: string[],
  projectRoot: string,
): Promise<void> {
  // Check all directories still exist
  for (const dir of beforeDirs) {
    await assertDirExists(projectRoot, dir);
  }
  // Check all files still exist
  for (const file of beforeFiles) {
    await assertFileExists(projectRoot, file);
  }
}
