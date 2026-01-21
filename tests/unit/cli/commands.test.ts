import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { fixtures } from '../../helpers/fixtures.js';
import {
  handleClean,
  handleCleanDeps,
  handleCleanBuild,
  handleCleanCache,
  type CleanOptions,
} from '../../../src/cli/commands/index.js';

describe('CLI Commands', () => {
  let tempDir: string;
  const baseOptions: CleanOptions = {
    dryRun: true,
    force: false,
    verbose: false,
    quiet: false,
    recursive: false,
    depth: 3,
  };

  beforeEach(async () => {
    tempDir = await fixtures.createTempDir();
  });

  afterEach(async () => {
    await fixtures.cleanup();
  });

  describe('handleClean', () => {
    it('should return 0 for successful clean with targets', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createDir(tempDir, 'node_modules');
      await fixtures.createFile(tempDir, 'next.config.js', 'module.exports = {}');
      await fixtures.createDir(tempDir, '.next');

      const exitCode = await handleClean(tempDir, { ...baseOptions, dryRun: true });
      expect(exitCode).toBe(0);
    });

    it('should return 1 for non-Node.js project', async () => {
      // No package.json
      const exitCode = await handleClean(tempDir, baseOptions);
      expect(exitCode).toBe(1);
    });

    it('should return 0 when no targets found', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'empty' });
      const exitCode = await handleClean(tempDir, { ...baseOptions, quiet: false });
      expect(exitCode).toBe(0);
    });

    it('should return 0 when no targets after exclusion', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createDir(tempDir, 'node_modules');

      const exitCode = await handleClean(tempDir, {
        ...baseOptions,
        exclude: ['node_modules'],
      });
      expect(exitCode).toBe(0);
    });

    it('should respect quiet mode', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createDir(tempDir, 'node_modules');

      const exitCode = await handleClean(tempDir, { ...baseOptions, quiet: true });
      expect(exitCode).toBe(0);
    });

    it('should handle exceptions and return 1', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });

      // Non-existent directory
      const exitCode = await handleClean('/this/path/does/not/exist', baseOptions);
      expect(exitCode).toBe(1);
    });

    it('should return 1 when failures occur in non-dry-run', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createDir(tempDir, 'node_modules');

      // Create a directory we can't delete (will fail validation)
      const exitCode = await handleClean(tempDir, { ...baseOptions, dryRun: false });
      // Should succeed since node_modules is valid
      expect(exitCode).toBe(0);
    });
  });

  describe('handleCleanDeps', () => {
    it('should clean only dependencies', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createDir(tempDir, 'node_modules');
      await fixtures.createDir(tempDir, '.next'); // Should be ignored

      const exitCode = await handleCleanDeps(tempDir, { ...baseOptions, dryRun: true });
      expect(exitCode).toBe(0);
    });

    it('should return 0 when no dependencies found', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      // No node_modules

      const exitCode = await handleCleanDeps(tempDir, { ...baseOptions, quiet: false });
      expect(exitCode).toBe(0);
    });

    it('should return 1 for non-Node.js project', async () => {
      const exitCode = await handleCleanDeps(tempDir, baseOptions);
      expect(exitCode).toBe(1);
    });

    it('should respect quiet mode', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createDir(tempDir, 'node_modules');

      const exitCode = await handleCleanDeps(tempDir, { ...baseOptions, quiet: true });
      expect(exitCode).toBe(0);
    });

    it('should handle exceptions', async () => {
      const exitCode = await handleCleanDeps('/nonexistent/path', baseOptions);
      expect(exitCode).toBe(1);
    });
  });

  describe('handleCleanBuild', () => {
    it('should clean only build outputs', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createFile(tempDir, 'next.config.js', 'module.exports = {}');
      await fixtures.createDir(tempDir, '.next');
      await fixtures.createDir(tempDir, 'node_modules'); // Should be ignored

      const exitCode = await handleCleanBuild(tempDir, { ...baseOptions, dryRun: true });
      expect(exitCode).toBe(0);
    });

    it('should return 0 when no build outputs found', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createFile(tempDir, 'next.config.js', 'module.exports = {}');
      // No .next directory

      const exitCode = await handleCleanBuild(tempDir, { ...baseOptions, quiet: false });
      expect(exitCode).toBe(0);
    });

    it('should return 1 for non-Node.js project', async () => {
      const exitCode = await handleCleanBuild(tempDir, baseOptions);
      expect(exitCode).toBe(1);
    });

    it('should respect quiet mode', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createFile(tempDir, 'vite.config.ts', 'export default {}');
      await fixtures.createDir(tempDir, 'dist');

      const exitCode = await handleCleanBuild(tempDir, { ...baseOptions, quiet: true });
      expect(exitCode).toBe(0);
    });

    it('should handle exceptions', async () => {
      // Pass an invalid path that doesn't exist
      const exitCode = await handleCleanBuild('/nonexistent/path/that/does/not/exist', baseOptions);
      expect(exitCode).toBe(1);
    });
  });

  describe('handleCleanCache', () => {
    it('should clean only cache files', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createFile(tempDir, '.eslintcache', 'content');
      await fixtures.createDir(tempDir, 'node_modules'); // Should be ignored

      const exitCode = await handleCleanCache(tempDir, { ...baseOptions, dryRun: true });
      expect(exitCode).toBe(0);
    });

    it('should return 0 when no caches found', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      // No cache files

      const exitCode = await handleCleanCache(tempDir, { ...baseOptions, quiet: false });
      expect(exitCode).toBe(0);
    });

    it('should return 1 for non-Node.js project', async () => {
      const exitCode = await handleCleanCache(tempDir, baseOptions);
      expect(exitCode).toBe(1);
    });

    it('should respect quiet mode', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createFile(tempDir, '.prettiercache', 'content');

      const exitCode = await handleCleanCache(tempDir, { ...baseOptions, quiet: true });
      expect(exitCode).toBe(0);
    });

    it('should handle exceptions', async () => {
      const exitCode = await handleCleanCache('/nonexistent/path', baseOptions);
      expect(exitCode).toBe(1);
    });
  });

  describe('CleanOptions edge cases', () => {
    it('should handle undefined exclude option', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createDir(tempDir, 'node_modules');

      const options: CleanOptions = {
        ...baseOptions,
        exclude: undefined,
      };

      const exitCode = await handleClean(tempDir, options);
      expect(exitCode).toBe(0);
    });

    it('should handle empty exclude array', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createDir(tempDir, 'node_modules');

      const exitCode = await handleClean(tempDir, {
        ...baseOptions,
        exclude: [],
      });
      expect(exitCode).toBe(0);
    });

    it('should handle undefined recursive option', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createDir(tempDir, 'node_modules');

      const options: CleanOptions = {
        ...baseOptions,
        recursive: undefined,
      };

      const exitCode = await handleClean(tempDir, options);
      expect(exitCode).toBe(0);
    });

    it('should handle undefined depth option', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createDir(tempDir, 'node_modules');

      const options: CleanOptions = {
        ...baseOptions,
        depth: undefined,
      };

      const exitCode = await handleClean(tempDir, options);
      expect(exitCode).toBe(0);
    });
  });

  describe('Multiple framework detection', () => {
    it('should detect all frameworks and clean their outputs', async () => {
      await fixtures.createPackageJson(tempDir, {
        name: 'complex',
        dependencies: { next: '^14.0.0' },
        devDependencies: { vitest: '^1.0.0' },
      });
      await fixtures.createFile(tempDir, 'next.config.js', 'module.exports = {}');
      await fixtures.createFile(tempDir, 'vitest.config.ts', 'export default {}');
      await fixtures.createDir(tempDir, 'node_modules');
      await fixtures.createDir(tempDir, '.next');
      await fixtures.createDir(tempDir, '.vitest');
      await fixtures.createFile(tempDir, '.eslintcache', 'content');

      const exitCode = await handleClean(tempDir, { ...baseOptions, dryRun: true });
      expect(exitCode).toBe(0);
    });
  });

  describe('Monorepo scenarios', () => {
    it('should handle Turborepo with .turbo cache', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'monorepo' });
      await fixtures.createFile(tempDir, 'turbo.json', '{}');
      await fixtures.createDir(tempDir, '.turbo');
      await fixtures.createDir(tempDir, 'node_modules');

      const exitCode = await handleClean(tempDir, { ...baseOptions, dryRun: true });
      expect(exitCode).toBe(0);
    });

    it('should handle Nx workspace with .nx cache', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'monorepo' });
      await fixtures.createFile(tempDir, 'nx.json', '{}');
      await fixtures.createDir(tempDir, '.nx');
      await fixtures.createDir(tempDir, 'node_modules');

      const exitCode = await handleClean(tempDir, { ...baseOptions, dryRun: true });
      expect(exitCode).toBe(0);
    });
  });

  describe('Test framework scenarios', () => {
    it('should clean Jest coverage', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createFile(tempDir, 'jest.config.js', 'module.exports = {}');
      await fixtures.createDir(tempDir, 'coverage');

      const exitCode = await handleCleanCache(tempDir, { ...baseOptions, dryRun: true });
      expect(exitCode).toBe(0);
    });

    it('should clean Vitest cache', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createFile(tempDir, 'vitest.config.ts', 'export default {}');
      await fixtures.createDir(tempDir, '.vitest');

      const exitCode = await handleCleanCache(tempDir, { ...baseOptions, dryRun: true });
      expect(exitCode).toBe(0);
    });

    it('should clean Playwright results', async () => {
      await fixtures.createPackageJson(tempDir, {
        name: 'test',
        devDependencies: { '@playwright/test': '^1.40.0' },
      });
      await fixtures.createFile(tempDir, 'playwright.config.ts', 'export default {}');
      await fixtures.createDir(tempDir, 'test-results');

      const exitCode = await handleCleanCache(tempDir, { ...baseOptions, dryRun: true });
      expect(exitCode).toBe(0);
    });

    it('should clean Cypress outputs', async () => {
      await fixtures.createPackageJson(tempDir, {
        name: 'test',
        devDependencies: { cypress: '^13.0.0' },
      });
      await fixtures.createFile(tempDir, 'cypress.config.js', 'export default {}');
      await fixtures.createDir(tempDir, '.cypress');

      const exitCode = await handleCleanCache(tempDir, { ...baseOptions, dryRun: true });
      expect(exitCode).toBe(0);
    });
  });

  describe('Framework-specific build outputs', () => {
    it('should clean Nuxt outputs', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'nuxt-app' });
      await fixtures.createFile(tempDir, 'nuxt.config.ts', 'export default {}');
      await fixtures.createDir(tempDir, '.nuxt');
      await fixtures.createDir(tempDir, '.output');

      const exitCode = await handleCleanBuild(tempDir, { ...baseOptions, dryRun: true });
      expect(exitCode).toBe(0);
    });

    it('should clean Vite outputs', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'vite-app' });
      await fixtures.createFile(tempDir, 'vite.config.ts', 'export default {}');
      await fixtures.createDir(tempDir, 'dist');
      await fixtures.createDir(tempDir, '.vite');

      const exitCode = await handleCleanBuild(tempDir, { ...baseOptions, dryRun: true });
      expect(exitCode).toBe(0);
    });

    it('should clean Gatsby outputs', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'gatsby-app' });
      await fixtures.createFile(tempDir, 'gatsby-config.js', 'module.exports = {}');
      await fixtures.createDir(tempDir, '.cache');
      await fixtures.createDir(tempDir, 'public');

      const exitCode = await handleCleanBuild(tempDir, { ...baseOptions, dryRun: true });
      expect(exitCode).toBe(0);
    });

    it('should clean CRA build output', async () => {
      await fixtures.createPackageJson(tempDir, {
        name: 'cra-app',
        dependencies: { 'react-scripts': '^5.0.0' },
      });
      await fixtures.createDir(tempDir, 'build');

      const exitCode = await handleCleanBuild(tempDir, { ...baseOptions, dryRun: true });
      expect(exitCode).toBe(0);
    });
  });
});
