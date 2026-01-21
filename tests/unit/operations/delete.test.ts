import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { deleteDirectory, deleteFile, batchDelete } from '../../../src/core/operations/delete.js';
import { validateSafePath } from '../../../src/core/safety.js';
import { fixtures } from '../../helpers/fixtures.js';
import { assertDirDeleted, assertDirExists, assertFileDeleted, assertFileExists } from '../../helpers/assertions.js';

describe('deleteDirectory', () => {
  let tempDir: string;

  beforeEach(async () => {
    tempDir = await fixtures.createTempDir();
  });

  afterEach(async () => {
    await fixtures.cleanup();
  });

  describe('with dryRun=true', () => {
    it('should not delete existing directory', async () => {
      await fixtures.createDir(tempDir, 'node_modules');
      await fixtures.createFile(tempDir, 'node_modules/test.txt', 'content');

      const validation = validateSafePath('node_modules', { projectRoot: tempDir });
      const result = await deleteDirectory('node_modules', validation, { dryRun: true, projectRoot: tempDir });

      expect(result.deleted).toBe(false);
      expect(result.dryRun).toBe(true);
      expect(result.error).toBeUndefined();

      // Verify directory still exists
      await assertDirExists(tempDir, 'node_modules');
    });

    it('should report non-existent directory as would-delete', async () => {
      const validation = validateSafePath('nonexistent', { projectRoot: tempDir });
      const result = await deleteDirectory('nonexistent', validation, { dryRun: true, projectRoot: tempDir });

      expect(result.deleted).toBe(false);
      expect(result.dryRun).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('should include dry-run status in result', async () => {
      await fixtures.createDir(tempDir, 'test-dir');
      const validation = validateSafePath('test-dir', { projectRoot: tempDir });
      const result = await deleteDirectory('test-dir', validation, { dryRun: true, projectRoot: tempDir });

      expect(result.dryRun).toBe(true);
    });
  });

  describe('with dryRun=false', () => {
    it('should delete existing directory', async () => {
      await fixtures.createDir(tempDir, 'node_modules');
      await fixtures.createFile(tempDir, 'node_modules/test.txt', 'content');

      const validation = validateSafePath('node_modules', { projectRoot: tempDir });
      const result = await deleteDirectory('node_modules', validation, { dryRun: false, projectRoot: tempDir });

      expect(result.deleted).toBe(true);
      expect(result.dryRun).toBe(false);
      expect(result.error).toBeUndefined();

      // Verify directory is deleted
      await assertDirDeleted(tempDir, 'node_modules');
    });

    it('should handle non-existent directory gracefully (idempotent)', async () => {
      const validation = validateSafePath('nonexistent', { projectRoot: tempDir });
      const result = await deleteDirectory('nonexistent', validation, { dryRun: false, projectRoot: tempDir });

      expect(result.deleted).toBe(true);
      expect(result.dryRun).toBe(false);
      expect(result.error).toBeUndefined();
    });

    it('should delete nested directories', async () => {
      await fixtures.createDir(tempDir, 'packages/core/node_modules');
      await fixtures.createFile(tempDir, 'packages/core/node_modules/test.txt', 'content');

      const validation = validateSafePath('packages/core/node_modules', { projectRoot: tempDir });
      const result = await deleteDirectory('packages/core/node_modules', validation, { dryRun: false, projectRoot: tempDir });

      expect(result.deleted).toBe(true);
      await assertDirDeleted(tempDir, 'packages/core/node_modules');
    });
  });

  describe('with invalid path', () => {
    it('should reject protected paths', async () => {
      const validation = validateSafePath('/', { projectRoot: tempDir });
      const result = await deleteDirectory('/', validation, { dryRun: false, projectRoot: tempDir });

      expect(result.deleted).toBe(false);
      expect(result.error).toBeDefined();
      expect(result.error).toContain('protected');
    });

    it('should reject paths that escape project root', async () => {
      const validation = validateSafePath('../etc', { projectRoot: tempDir });
      const result = await deleteDirectory('../etc', validation, { dryRun: false, projectRoot: tempDir });

      expect(result.deleted).toBe(false);
      expect(result.error).toContain('escapes project root');
    });
  });
});

describe('deleteFile', () => {
  let tempDir: string;

  beforeEach(async () => {
    tempDir = await fixtures.createTempDir();
  });

  afterEach(async () => {
    await fixtures.cleanup();
  });

  describe('with dryRun=true', () => {
    it('should not delete existing file', async () => {
      await fixtures.createFile(tempDir, 'test.log', 'log content');

      const validation = validateSafePath('test.log', { projectRoot: tempDir });
      const result = await deleteFile('test.log', validation, { dryRun: true, projectRoot: tempDir });

      expect(result.deleted).toBe(false);
      expect(result.dryRun).toBe(true);

      await assertFileExists(tempDir, 'test.log');
    });

    it('should report non-existent file as would-delete', async () => {
      const validation = validateSafePath('nonexistent.txt', { projectRoot: tempDir });
      const result = await deleteFile('nonexistent.txt', validation, { dryRun: true, projectRoot: tempDir });

      expect(result.deleted).toBe(false);
      expect(result.dryRun).toBe(true);
      expect(result.error).toBeUndefined();
    });
  });

  describe('with dryRun=false', () => {
    it('should delete existing file', async () => {
      await fixtures.createFile(tempDir, 'test.log', 'log content');

      const validation = validateSafePath('test.log', { projectRoot: tempDir });
      const result = await deleteFile('test.log', validation, { dryRun: false, projectRoot: tempDir });

      expect(result.deleted).toBe(true);
      expect(result.dryRun).toBe(false);

      await assertFileDeleted(tempDir, 'test.log');
    });

    it('should handle non-existent file gracefully', async () => {
      const validation = validateSafePath('nonexistent.txt', { projectRoot: tempDir });
      const result = await deleteFile('nonexistent.txt', validation, { dryRun: false, projectRoot: tempDir });

      expect(result.deleted).toBe(true);
      expect(result.error).toBeUndefined();
    });

  });

  describe('with invalid path', () => {
    it('should reject protected paths', async () => {
      const validation = validateSafePath('/', { projectRoot: tempDir });
      const result = await deleteFile('/', validation, { dryRun: false, projectRoot: tempDir });

      expect(result.deleted).toBe(false);
      expect(result.error).toBeDefined();
      expect(result.error).toContain('protected');
    });

    it('should reject paths that escape project root', async () => {
      const validation = validateSafePath('../etc/passwd', { projectRoot: tempDir });
      const result = await deleteFile('../etc/passwd', validation, { dryRun: false, projectRoot: tempDir });

      expect(result.deleted).toBe(false);
      expect(result.error).toContain('escapes project root');
    });

    it('should return error for invalid validation with dryRun', async () => {
      const validation = validateSafePath('/protected', { projectRoot: tempDir });
      const result = await deleteFile('/protected', validation, { dryRun: true, projectRoot: tempDir });

      expect(result.deleted).toBe(false);
      expect(result.dryRun).toBe(true);
      expect(result.error).toBeDefined();
    });

    it('should return error for invalid validation without dryRun', async () => {
      const validation = validateSafePath('/protected', { projectRoot: tempDir });
      const result = await deleteFile('/protected', validation, { dryRun: false, projectRoot: tempDir });

      expect(result.deleted).toBe(false);
      expect(result.dryRun).toBe(false);
      expect(result.error).toBeDefined();
    });
  });
});

describe('batchDelete', () => {
  let tempDir: string;

  beforeEach(async () => {
    tempDir = await fixtures.createTempDir();
  });

  afterEach(async () => {
    await fixtures.cleanup();
  });

  it('should delete all targets when dryRun=false', async () => {
    await fixtures.createDir(tempDir, 'node_modules');
    await fixtures.createDir(tempDir, '.next');
    await fixtures.createFile(tempDir, 'test.log', 'content');

    const targets = [
      { path: 'node_modules', type: 'dir' as const, validation: validateSafePath('node_modules', { projectRoot: tempDir }) },
      { path: '.next', type: 'dir' as const, validation: validateSafePath('.next', { projectRoot: tempDir }) },
      { path: 'test.log', type: 'file' as const, validation: validateSafePath('test.log', { projectRoot: tempDir }) },
    ];

    const result = await batchDelete(targets, { dryRun: false, projectRoot: tempDir });

    expect(result.successCount).toBe(3);
    expect(result.failureCount).toBe(0);
    expect(result.totalDeleted).toBe(3);
    expect(result.results).toHaveLength(3);
  });

  it('should not delete any targets when dryRun=true', async () => {
    await fixtures.createDir(tempDir, 'node_modules');
    await fixtures.createDir(tempDir, '.next');
    await fixtures.createFile(tempDir, 'test.log', 'content');

    const targets = [
      { path: 'node_modules', type: 'dir' as const, validation: validateSafePath('node_modules', { projectRoot: tempDir }) },
      { path: '.next', type: 'dir' as const, validation: validateSafePath('.next', { projectRoot: tempDir }) },
      { path: 'test.log', type: 'file' as const, validation: validateSafePath('test.log', { projectRoot: tempDir }) },
    ];

    const result = await batchDelete(targets, { dryRun: true, projectRoot: tempDir });

    expect(result.successCount).toBe(3); // All "succeed" in dry-run
    expect(result.totalDeleted).toBe(0); // But nothing actually deleted

    // Verify everything still exists
    await assertDirExists(tempDir, 'node_modules');
    await assertDirExists(tempDir, '.next');
    await assertFileExists(tempDir, 'test.log');
  });

  it('should handle partial failures', async () => {
    await fixtures.createDir(tempDir, 'node_modules');
    // Don't create .next - it doesn't exist

    const targets = [
      { path: 'node_modules', type: 'dir' as const, validation: validateSafePath('node_modules', { projectRoot: tempDir }) },
      { path: '../protected', type: 'dir' as const, validation: validateSafePath('../protected', { projectRoot: tempDir }) },
    ];

    const result = await batchDelete(targets, { dryRun: false, projectRoot: tempDir });

    // node_modules succeeds (deleted), ../protected fails validation (error)
    expect(result.successCount).toBe(1);
    expect(result.failureCount).toBe(1); // Path validation makes ../protected fail
  });

  it('should include all results in response', async () => {
    await fixtures.createDir(tempDir, 'node_modules');

    const targets = [
      { path: 'node_modules', type: 'dir' as const, validation: validateSafePath('node_modules', { projectRoot: tempDir }) },
    ];

    const result = await batchDelete(targets, { dryRun: false, projectRoot: tempDir });

    expect(result.results).toHaveLength(1);
    expect(result.results[0].path).toBe('node_modules');
    expect(result.results[0].deleted).toBe(true);
    expect(result.results[0].dryRun).toBe(false);
  });

  it('should handle empty target list', async () => {
    const result = await batchDelete([], { dryRun: false, projectRoot: tempDir });

    expect(result.successCount).toBe(0);
    expect(result.failureCount).toBe(0);
    expect(result.totalDeleted).toBe(0);
    expect(result.results).toHaveLength(0);
  });
});
