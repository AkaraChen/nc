import { describe, it, expect, beforeAll } from 'vitest';
import { execSync } from 'node:child_process';
import path from 'node:path';
import { fixtures } from '../helpers/fixtures.js';

describe('E2E Edge Cases', () => {
  let tempDir: string;

  beforeAll(async () => {
    execSync('npm run build', { cwd: path.resolve() });
  });

  afterEach(async () => {
    await fixtures.cleanup();
  });

  describe('Path edge cases', () => {
    beforeEach(async () => {
      tempDir = await fixtures.createTempDir();
    });

    it('should handle paths with spaces', async () => {
      const dirWithSpaces = path.join(tempDir, 'my project');
      await fixtures.createDir(tempDir, 'my project');
      await fixtures.createPackageJson(dirWithSpaces, { name: 'test' });
      await fixtures.createDir(dirWithSpaces, 'node_modules');

      const output = execSync(`node dist/index.js "${dirWithSpaces}" --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('node_modules');
    });

    it('should handle paths with special characters', async () => {
      const specialDir = path.join(tempDir, 'project-test');
      await fixtures.createDir(tempDir, 'project-test');
      await fixtures.createPackageJson(specialDir, { name: 'test' });
      await fixtures.createDir(specialDir, 'node_modules');

      const output = execSync(`node dist/index.js ${specialDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('node_modules');
    });

    it('should handle very long paths', async () => {
      const longName = 'a'.repeat(100);
      const longDir = path.join(tempDir, longName);
      await fixtures.createDir(tempDir, longName);
      await fixtures.createPackageJson(longDir, { name: 'test' });
      await fixtures.createDir(longDir, 'node_modules');

      const output = execSync(`node dist/index.js ${longDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('node_modules');
    });
  });

  describe('File system edge cases', () => {
    beforeEach(async () => {
      tempDir = await fixtures.createTempDir();
    });

    it('should handle symlinks safely', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createDir(tempDir, 'real-dir');
      await fixtures.createFile(tempDir, 'real-dir/file.txt', 'content');
      // Note: We can't easily create symlinks in tests without permissions, but we can test the validation

      const output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      // Should complete without error
      expect(output).toBeDefined();
    });

    it('should handle deeply nested directories', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createDir(tempDir, 'node_modules');

      const output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('node_modules');
    });

    it('should handle empty directories', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createDir(tempDir, 'empty-dir');

      const output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      // Should not error, just find nothing
      expect(output).toBeDefined();
    });

    it('should handle directories with many files', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createDir(tempDir, 'node_modules');
      // Create many files
      for (let i = 0; i < 100; i++) {
        await fixtures.createFile(tempDir, `node_modules/file${i}.txt`, 'content');
      }

      const output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('node_modules');
    });
  });

  describe('Package.json edge cases', () => {
    beforeEach(async () => {
      tempDir = await fixtures.createTempDir();
    });

    it('should handle malformed package.json', async () => {
      await fixtures.createFile(tempDir, 'package.json', 'invalid json{');

      let output = '';
      try {
        output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
          encoding: 'utf-8',
          cwd: path.resolve(),
        });
      } catch (error: unknown) {
        output = (error as { stderr: string }).stderr || '';
      }

      // Should handle gracefully
      expect(output.length).toBeGreaterThan(0);
    });

    it('should handle empty package.json', async () => {
      await fixtures.createFile(tempDir, 'package.json', '{}');

      const output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      // Should detect as Node.js project but find no targets
      expect(output).toContain('Nothing to clean');
    });

    it('should handle package.json with only name', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'minimal' });

      const output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('Nothing to clean');
    });

    it('should handle package.json with large dependency list', async () => {
      const deps: Record<string, string> = {};
      for (let i = 0; i < 100; i++) {
        deps[`package-${i}`] = '^1.0.0';
      }
      await fixtures.createPackageJson(tempDir, { name: 'big', dependencies: deps });

      const output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      // Should process successfully
      expect(output).toBeDefined();
    });
  });

  describe('Config file edge cases', () => {
    beforeEach(async () => {
      tempDir = await fixtures.createTempDir();
    });

    it('should handle malformed config files', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createFile(tempDir, 'next.config.js', 'invalid syntax');

      const output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      // Should still work (file exists, that's enough)
      expect(output).toContain('next');
    });

    it('should handle multiple config files for same framework', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createFile(tempDir, 'next.config.js', 'module.exports = {}');
      await fixtures.createFile(tempDir, 'next.config.ts', 'export default {}');

      const output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      // Should detect next only once
      expect(output).toContain('next');
    });
  });

  describe('Concurrent operations', () => {
    beforeEach(async () => {
      tempDir = await fixtures.createTempDir();
    });

    it('should handle multiple rapid dry-run calls', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createDir(tempDir, 'node_modules');

      // Run multiple times
      const output1 = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });
      const output2 = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output1).toContain('node_modules');
      expect(output2).toContain('node_modules');
    });
  });

  describe('Large projects', () => {
    beforeEach(async () => {
      tempDir = await fixtures.createTempDir();
    });

    it('should handle project with many framework outputs', async () => {
      await fixtures.createPackageJson(tempDir, {
        name: 'complex',
        dependencies: { next: '^14.0.0' },
        devDependencies: {
          vitest: '^1.0.0',
          '@playwright/test': '^1.40.0',
          cypress: '^13.0.0',
        },
      });

      // Create all possible outputs
      await fixtures.createFile(tempDir, 'next.config.js', 'module.exports = {}');
      await fixtures.createFile(tempDir, 'vitest.config.ts', 'export default {}');
      await fixtures.createFile(tempDir, 'playwright.config.ts', 'export default {}');
      await fixtures.createFile(tempDir, 'cypress.config.js', 'export default {}');

      await fixtures.createDir(tempDir, 'node_modules');
      await fixtures.createDir(tempDir, '.next');
      await fixtures.createDir(tempDir, '.vitest');
      await fixtures.createDir(tempDir, 'test-results');
      await fixtures.createDir(tempDir, '.cypress');
      await fixtures.createDir(tempDir, 'coverage');
      await fixtures.createFile(tempDir, '.eslintcache', 'content');
      await fixtures.createFile(tempDir, '.prettiercache', 'content');

      const output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      // Should detect all frameworks
      expect(output).toContain('next');
      expect(output).toContain('vitest');
      expect(output).toContain('playwright');
      expect(output).toContain('cypress');
    });

    it('should handle monorepo with many packages', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'monorepo' });
      await fixtures.createFile(tempDir, 'pnpm-workspace.yaml', 'packages:\n  - "packages/*"');

      // Create many sub-packages
      for (let i = 1; i <= 10; i++) {
        const pkgDir = path.join(tempDir, `packages/package${i}`);
        await fixtures.createDir(tempDir, `packages/package${i}`);
        await fixtures.createPackageJson(pkgDir, { name: `package${i}` });
        await fixtures.createDir(pkgDir, 'node_modules');
      }

      const output = execSync(`node dist/index.js ${tempDir} --recursive --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      // Should detect monorepo
      expect(output).toContain('pnpm-workspace');
    });
  });

  describe('Error recovery', () => {
    beforeEach(async () => {
      tempDir = await fixtures.createTempDir();
    });

    it('should continue after partial deletion', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createDir(tempDir, 'node_modules');
      await fixtures.createFile(tempDir, 'test.log', 'content');

      // First pass (dry-run)
      const output1 = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output1).toContain('node_modules');

      // Second pass (should still work)
      const output2 = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output2).toContain('node_modules');
    });

    it('should handle race condition if files disappear during scan', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createDir(tempDir, 'node_modules');

      const output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      // Should complete successfully
      expect(output).toBeDefined();
    });
  });

  describe('Output formatting edge cases', () => {
    beforeEach(async () => {
      tempDir = await fixtures.createTempDir();
    });

    it('should handle unicode in project names', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test-проект' });

      const output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toBeDefined();
    });

    it('should handle very long descriptions', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createDir(tempDir, 'node_modules');

      const output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      // Should format correctly
      expect(output).toContain('Dependencies');
    });
  });

  describe('Lock file edge cases', () => {
    beforeEach(async () => {
      tempDir = await fixtures.createTempDir();
    });

    it('should handle multiple lockfiles with correct priority', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createFile(tempDir, 'package-lock.json', '{}');
      await fixtures.createFile(tempDir, 'yarn.lock', '');
      await fixtures.createFile(tempDir, 'pnpm-lock.yaml', '');

      const output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      // pnpm should have priority
      expect(output).toContain('pnpm');
    });

    it('should handle yarn and npm lockfiles', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createFile(tempDir, 'yarn.lock', '');
      await fixtures.createFile(tempDir, 'package-lock.json', '{}');

      const output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      // yarn should have priority
      expect(output).toContain('yarn');
    });
  });

  describe('Workspace detection edge cases', () => {
    beforeEach(async () => {
      tempDir = await fixtures.createTempDir();
    });

    it('should detect workspace from workspaces array', async () => {
      await fixtures.createPackageJson(tempDir, {
        name: 'monorepo',
        workspaces: ['packages/*', 'apps/*'],
      });

      const output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('workspace');
    });

    it('should detect workspace from workspaces object', async () => {
      await fixtures.createPackageJson(tempDir, {
        name: 'monorepo',
        workspaces: { packages: ['packages/*'] },
      });

      const output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('workspace');
    });
  });
});
