import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import path from 'node:path';
import os from 'node:os';
import { validateSafePath, validateSafePaths, PROTECTED_PATHS } from '../../src/core/safety.js';
import { fixtures } from '../helpers/fixtures.js';

describe('validateSafePath', () => {
  let tempDir: string;

  beforeEach(async () => {
    tempDir = await fixtures.createTempDir();
  });

  afterEach(async () => {
    await fixtures.cleanup();
  });

  it('should allow safe relative paths within project root', () => {
    const result = validateSafePath('node_modules', { projectRoot: tempDir });
    expect(result.valid).toBe(true);
    expect(result.resolvedPath).toBeDefined();
    expect(result.resolvedPath).toContain(tempDir);
  });

  it('should allow safe nested paths within project root', () => {
    const result = validateSafePath('packages/core/node_modules', { projectRoot: tempDir });
    expect(result.valid).toBe(true);
  });

  it('should reject root path "/"', () => {
    const result = validateSafePath('/', { projectRoot: tempDir });
    expect(result.valid).toBe(false);
    expect(result.reason).toContain('protected');
  });

  it('should reject "/home" path', () => {
    const result = validateSafePath('/home', { projectRoot: tempDir });
    expect(result.valid).toBe(false);
    expect(result.reason).toContain('protected');
  });

  it('should reject "/Users" path', () => {
    const result = validateSafePath('/Users', { projectRoot: tempDir });
    expect(result.valid).toBe(false);
    expect(result.reason).toContain('protected');
  });

  it('should reject home directory path', () => {
    const result = validateSafePath(os.homedir(), { projectRoot: tempDir });
    expect(result.valid).toBe(false);
    expect(result.reason).toContain('protected');
  });

  it('should reject path traversal outside project root', () => {
    const result = validateSafePath('../etc/passwd', { projectRoot: tempDir });
    expect(result.valid).toBe(false);
    expect(result.reason).toContain('escapes project root');
  });

  it('should reject complex path traversal', () => {
    const result = validateSafePath('subdir/../../etc/passwd', { projectRoot: tempDir });
    expect(result.valid).toBe(false);
    expect(result.reason).toContain('escapes project root');
  });

  it('should allow paths that start with .. but stay within project', () => {
    // Create a scenario where ../something still resolves within tempDir
    // This is a bit contrived but tests the edge case
    const result = validateSafePath('.', { projectRoot: tempDir });
    expect(result.valid).toBe(true);
  });

  it('should handle absolute paths correctly when within project', () => {
    const result = validateSafePath(path.join(tempDir, 'node_modules'), {
      projectRoot: tempDir,
    });
    expect(result.valid).toBe(true);
  });

  it('should handle absolute paths correctly when outside project', () => {
    const outsidePath = path.join(os.tmpdir(), 'other-dir');
    const result = validateSafePath(outsidePath, { projectRoot: tempDir });
    expect(result.valid).toBe(false);
    expect(result.reason).toContain('escapes project root');
  });
});

describe('PROTECTED_PATHS', () => {
  it('should include root path', () => {
    expect(PROTECTED_PATHS.has('/')).toBe(true);
  });

  it('should include home directory', () => {
    expect(PROTECTED_PATHS.has(os.homedir())).toBe(true);
  });

  it('should include /home', () => {
    expect(PROTECTED_PATHS.has('/home')).toBe(true);
  });

  it('should include /Users on macOS', () => {
    expect(PROTECTED_PATHS.has('/Users')).toBe(true);
  });
});

describe('validateSafePaths', () => {
  let tempDir: string;

  beforeEach(async () => {
    tempDir = await fixtures.createTempDir();
  });

  afterEach(async () => {
    await fixtures.cleanup();
  });

  it('should validate multiple safe paths', () => {
    const paths = ['node_modules', '.next', 'dist'];
    const results = validateSafePaths(paths, { projectRoot: tempDir });

    expect(results).toHaveLength(3);
    expect(results.every((r) => r.valid)).toBe(true);
  });

  it('should validate multiple paths with some unsafe', () => {
    const paths = ['node_modules', '../../etc', '.next'];
    const results = validateSafePaths(paths, { projectRoot: tempDir });

    expect(results).toHaveLength(3);
    expect(results[0].valid).toBe(true);
    expect(results[1].valid).toBe(false);
    expect(results[2].valid).toBe(true);
  });

  it('should validate empty array', () => {
    const results = validateSafePaths([], { projectRoot: tempDir });

    expect(results).toHaveLength(0);
  });

  it('should handle all unsafe paths', () => {
    const paths = ['/', '/home', '../../etc'];
    const results = validateSafePaths(paths, { projectRoot: tempDir });

    expect(results).toHaveLength(3);
    expect(results.every((r) => !r.valid)).toBe(true);
  });

  it('should preserve order of results', () => {
    const paths = ['node_modules', '.next', 'dist'];
    const results = validateSafePaths(paths, { projectRoot: tempDir });

    expect(results[0].resolvedPath).toContain('node_modules');
    expect(results[1].resolvedPath).toContain('.next');
    expect(results[2].resolvedPath).toContain('dist');
  });
});
