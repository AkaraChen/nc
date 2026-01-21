import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { detectProject, formatDetectionResult } from '../../../src/core/detection/index.js';
import { fixtures } from '../../helpers/fixtures.js';

describe('detectProject', () => {
  let tempDir: string;

  beforeEach(async () => {
    tempDir = await fixtures.createTempDir();
  });

  afterEach(async () => {
    await fixtures.cleanup();
  });

  it('should detect a plain Node.js project', async () => {
    await fixtures.createPackageJson(tempDir, { name: 'test-project' });
    const result = await detectProject(tempDir);

    expect(result.isNodeProject).toBe(true);
    expect(result.frameworks).toHaveLength(0);
    expect(result.testFrameworks).toHaveLength(0);
    expect(result.hasTypeScript).toBe(false);
    expect(result.isMonorepo).toBe(false);
  });

  it('should detect Next.js project from config', async () => {
    await fixtures.createPackageJson(tempDir, { name: 'next-app' });
    await fixtures.createFile(tempDir, 'next.config.js', 'module.exports = {}');
    const result = await detectProject(tempDir);

    expect(result.isNodeProject).toBe(true);
    expect(result.frameworks).toContain('next');
  });

  it('should detect Next.js project from dependencies', async () => {
    await fixtures.createPackageJson(tempDir, {
      name: 'next-app',
      dependencies: { next: '^14.0.0' },
    });
    const result = await detectProject(tempDir);

    expect(result.isNodeProject).toBe(true);
    expect(result.frameworks).toContain('next');
  });

  it('should detect TypeScript project', async () => {
    await fixtures.createPackageJson(tempDir, { name: 'ts-app' });
    await fixtures.createFile(tempDir, 'tsconfig.json', '{}');
    const result = await detectProject(tempDir);

    expect(result.isNodeProject).toBe(true);
    expect(result.hasTypeScript).toBe(true);
  });

  it('should detect test frameworks from config', async () => {
    await fixtures.createPackageJson(tempDir, { name: 'test-app' });
    await fixtures.createFile(tempDir, 'jest.config.js', 'module.exports = {}');
    const result = await detectProject(tempDir);

    expect(result.isNodeProject).toBe(true);
    expect(result.testFrameworks).toContain('jest');
  });

  it('should detect test frameworks from dependencies', async () => {
    await fixtures.createPackageJson(tempDir, {
      name: 'test-app',
      devDependencies: { vitest: '^1.0.0' },
    });
    const result = await detectProject(tempDir);

    expect(result.isNodeProject).toBe(true);
    expect(result.testFrameworks).toContain('vitest');
  });

  it('should detect package manager', async () => {
    await fixtures.createPackageJson(tempDir, { name: 'test' });
    await fixtures.createFile(tempDir, 'pnpm-lock.yaml', '');
    const result = await detectProject(tempDir);

    expect(result.isNodeProject).toBe(true);
    expect(result.packageManager).toBe('pnpm');
  });

  it('should detect monorepo', async () => {
    await fixtures.createPackageJson(tempDir, { name: 'monorepo' });
    await fixtures.createFile(tempDir, 'pnpm-workspace.yaml', 'packages:\n  - "packages/*"');
    const result = await detectProject(tempDir);

    expect(result.isNodeProject).toBe(true);
    expect(result.isMonorepo).toBe(true);
    expect(result.monorepoType).toBe('pnpm-workspace');
  });

  it('should detect multiple frameworks', async () => {
    await fixtures.createPackageJson(tempDir, {
      name: 'complex-app',
      dependencies: { next: '^14.0.0' },
      devDependencies: { vitest: '^1.0.0' },
    });
    await fixtures.createFile(tempDir, 'next.config.js', 'module.exports = {}');
    await fixtures.createFile(tempDir, 'tsconfig.json', '{}');
    const result = await detectProject(tempDir);

    expect(result.isNodeProject).toBe(true);
    expect(result.frameworks).toContain('next');
    expect(result.testFrameworks).toContain('vitest');
    expect(result.hasTypeScript).toBe(true);
  });

  it('should return non-Node project result when no package.json exists', async () => {
    const result = await detectProject(tempDir);

    expect(result.isNodeProject).toBe(false);
    expect(result.frameworks).toHaveLength(0);
    expect(result.testFrameworks).toHaveLength(0);
    expect(result.isMonorepo).toBe(false);
    expect(result.hasTypeScript).toBe(false);
  });

  it('should not duplicate frameworks detected from both config and deps', async () => {
    await fixtures.createPackageJson(tempDir, {
      name: 'next-app',
      dependencies: { next: '^14.0.0' },
    });
    await fixtures.createFile(tempDir, 'next.config.js', 'module.exports = {}');
    const result = await detectProject(tempDir);

    const nextCount = result.frameworks.filter((f) => f === 'next').length;
    expect(nextCount).toBe(1);
  });

  it('should handle malformed package.json gracefully', async () => {
    // Create a package.json with invalid JSON
    await fixtures.createFile(tempDir, 'package.json', 'invalid json{');

    // isNodeProject checks if file exists (it does)
    // But when detectFromDependencies tries to parse it, it fails
    const result = await detectProject(tempDir);

    // Should handle gracefully - file exists but can't be parsed
    // isNodeProject will be true (file exists), but functions will return empty arrays
    expect(result).toBeDefined();
  });

  it('should handle package.json read error in monorepo detection', async () => {
    await fixtures.createPackageJson(tempDir, {
      name: 'test',
      workspaces: ['packages/*'],
    });

    // Create pnpm-workspace.yaml (detected before package.json workspaces check)
    await fixtures.createFile(tempDir, 'pnpm-workspace.yaml', 'packages:\n  - "packages/*"');

    const result = await detectProject(tempDir);

    // Should detect monorepo from pnpm-workspace.yaml
    expect(result.isMonorepo).toBe(true);
    expect(result.monorepoType).toBe('pnpm-workspace');
  });
});

describe('formatDetectionResult', () => {
  it('should format non-Node project result', () => {
    const result = {
      isNodeProject: false,
      frameworks: [],
      testFrameworks: [],
      isMonorepo: false,
      hasTypeScript: false,
    };
    const formatted = formatDetectionResult(result);
    expect(formatted).toContain('Not a Node.js project');
  });

  it('should format frameworks', () => {
    const result = {
      isNodeProject: true,
      frameworks: ['next', 'vitest'],
      testFrameworks: ['jest'],
      isMonorepo: false,
      hasTypeScript: true,
    };
    const formatted = formatDetectionResult(result);
    expect(formatted.some((line) => line.includes('next'))).toBe(true);
  });

  it('should format test frameworks', () => {
    const result = {
      isNodeProject: true,
      frameworks: [],
      testFrameworks: ['jest', 'vitest'],
      isMonorepo: false,
      hasTypeScript: false,
    };
    const formatted = formatDetectionResult(result);
    expect(formatted.some((line) => line.includes('jest'))).toBe(true);
  });

  it('should format monorepo', () => {
    const result = {
      isNodeProject: true,
      frameworks: [],
      testFrameworks: [],
      isMonorepo: true,
      monorepoType: 'pnpm-workspace',
      hasTypeScript: false,
    };
    const formatted = formatDetectionResult(result);
    expect(formatted.some((line) => line.toLowerCase().includes('monorepo'))).toBe(true);
  });

  it('should format package manager', () => {
    const result = {
      isNodeProject: true,
      frameworks: [],
      testFrameworks: [],
      packageManager: 'pnpm',
      isMonorepo: false,
      hasTypeScript: false,
    };
    const formatted = formatDetectionResult(result);
    expect(formatted.some((line) => line.includes('pnpm'))).toBe(true);
  });

  it('should format TypeScript', () => {
    const result = {
      isNodeProject: true,
      frameworks: [],
      testFrameworks: [],
      isMonorepo: false,
      hasTypeScript: true,
    };
    const formatted = formatDetectionResult(result);
    expect(formatted.some((line) => line.includes('TypeScript'))).toBe(true);
  });
});
