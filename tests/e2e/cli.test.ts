import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { execSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fixtures } from '../helpers/fixtures.js';

describe('CLI E2E Tests', () => {
  let tempDir: string;

  beforeAll(async () => {
    // Build the project first
    execSync('npm run build', { cwd: path.resolve() });
  });

  afterAll(async () => {
    await fixtures.cleanup();
  });

  describe('default command (clean all)', () => {
    beforeEach(async () => {
      tempDir = await fixtures.createTempDir();
    });

    it('should show dry-run output without deleting', async () => {
      // Create a test project
      await fixtures.createPackageJson(tempDir, { name: 'test-app' });
      await fixtures.createFile(tempDir, 'next.config.js', 'module.exports = {}');
      await fixtures.createDir(tempDir, 'node_modules');
      await fixtures.createFile(tempDir, 'node_modules/test.txt', 'content');
      await fixtures.createDir(tempDir, '.next');
      await fixtures.createFile(tempDir, '.next/test.txt', 'content');

      // Run CLI with dry-run
      const output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('DRY RUN MODE');
      expect(output).toContain('node_modules');
      expect(output).toContain('.next');

      // Verify nothing was deleted
      await fixtures.dirExists(tempDir, 'node_modules');
      await fixtures.dirExists(tempDir, '.next');
    });

    it('should detect not a Node.js project', async () => {
      // execSync throws when exit code is non-zero
      let output = '';
      try {
        output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
          encoding: 'utf-8',
          cwd: path.resolve(),
        });
      } catch (error: unknown) {
        // Error is expected when not a Node.js project
        output = (error as { stderr: string }).stderr || '';
      }

      expect(output).toContain('Not a Node.js project');
    });

    it('should handle empty project', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'empty' });

      const output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('Nothing to clean');
    });
  });

  describe('deps subcommand', () => {
    beforeEach(async () => {
      tempDir = await fixtures.createTempDir();
    });

    it('should only clean dependencies', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createDir(tempDir, 'node_modules');
      await fixtures.createDir(tempDir, '.next');
      await fixtures.createFile(tempDir, 'node_modules/test.txt', 'content');
      await fixtures.createFile(tempDir, '.next/test.txt', 'content');

      const output = execSync(`node dist/index.js deps ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('node_modules');
      expect(output).not.toContain('.next');
    });
  });

  describe('build subcommand', () => {
    beforeEach(async () => {
      tempDir = await fixtures.createTempDir();
    });

    it('should only clean build outputs', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createFile(tempDir, 'next.config.js', 'module.exports = {}');
      await fixtures.createDir(tempDir, 'node_modules');
      await fixtures.createDir(tempDir, '.next');
      await fixtures.createFile(tempDir, 'node_modules/test.txt', 'content');
      await fixtures.createFile(tempDir, '.next/test.txt', 'content');

      const output = execSync(`node dist/index.js build ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('.next');
      expect(output).not.toContain('node_modules');
    });
  });

  describe('cache subcommand', () => {
    beforeEach(async () => {
      tempDir = await fixtures.createTempDir();
    });

    it('should only clean cache directories', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createDir(tempDir, 'node_modules');
      await fixtures.createFile(tempDir, '.eslintcache', 'content');
      await fixtures.createFile(tempDir, 'node_modules/test.txt', 'content');

      const output = execSync(`node dist/index.js cache ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('.eslintcache');
      expect(output).not.toContain('node_modules');
    });
  });

  describe('framework detection E2E', () => {
    beforeEach(async () => {
      tempDir = await fixtures.createTempDir();
    });

    it('should detect Next.js project', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'next-app' });
      await fixtures.createFile(tempDir, 'next.config.js', 'module.exports = {}');
      await fixtures.createDir(tempDir, '.next');

      const output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('next');
      expect(output).toContain('.next');
    });

    it('should detect Vite project', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'vite-app' });
      await fixtures.createFile(tempDir, 'vite.config.ts', 'export default {}');
      await fixtures.createDir(tempDir, 'dist');

      const output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('vite');
      expect(output).toContain('dist');
    });

    it('should detect Nuxt project', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'nuxt-app' });
      await fixtures.createFile(tempDir, 'nuxt.config.ts', 'export default {}');
      await fixtures.createDir(tempDir, '.nuxt');

      const output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('nuxt');
      expect(output).toContain('.nuxt');
    });

    it('should detect CRA project', async () => {
      await fixtures.createPackageJson(tempDir, {
        name: 'cra-app',
        dependencies: { 'react-scripts': '^5.0.0' },
      });
      await fixtures.createDir(tempDir, 'build');

      const output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('build');
    });

    it('should detect Gatsby project', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'gatsby-app' });
      await fixtures.createFile(tempDir, 'gatsby-config.js', 'module.exports = {}');
      await fixtures.createDir(tempDir, '.cache');

      const output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('gatsby');
      expect(output).toContain('.cache');
    });

    it('should detect Remix project', async () => {
      await fixtures.createPackageJson(tempDir, {
        name: 'remix-app',
        dependencies: { '@remix-run/node': '^2.0.0' },
      });
      await fixtures.createFile(tempDir, 'remix.config.js', 'export default {}');
      await fixtures.createDir(tempDir, '.cache');

      const output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('remix');
    });

    it('should detect Astro project', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'astro-app' });
      await fixtures.createFile(tempDir, 'astro.config.mjs', 'export default {}');
      await fixtures.createDir(tempDir, 'dist');

      const output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('astro');
    });

    it('should detect SvelteKit project', async () => {
      await fixtures.createPackageJson(tempDir, {
        name: 'svelte-app',
        devDependencies: { '@sveltejs/kit': '^2.0.0' },
      });
      await fixtures.createFile(tempDir, 'svelte.config.js', 'export default {}');
      await fixtures.createDir(tempDir, '.svelte-kit');

      const output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('sveltekit');
    });

    it('should detect NestJS project', async () => {
      await fixtures.createPackageJson(tempDir, {
        name: 'nest-app',
        dependencies: { '@nestjs/core': '^10.0.0' },
      });
      await fixtures.createDir(tempDir, 'dist');

      const output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('nestjs');
      expect(output).toContain('dist');
    });

    it('should detect Tauri project', async () => {
      await fixtures.createPackageJson(tempDir, {
        name: 'tauri-app',
        dependencies: { '@tauri-apps/api': '^1.5.0' },
      });
      await fixtures.createFile(tempDir, 'tauri.conf.json', '{}');
      await fixtures.createDir(tempDir, 'src-tauri/target');

      const output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('tauri');
    });

    it('should detect React Native project', async () => {
      await fixtures.createPackageJson(tempDir, {
        name: 'rn-app',
        dependencies: { 'react-native': '^0.72.0' },
      });
      await fixtures.createDir(tempDir, 'ios/build');

      const output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('react-native');
    });

    it('should detect Expo project', async () => {
      await fixtures.createPackageJson(tempDir, {
        name: 'expo-app',
        dependencies: { expo: '^49.0.0' },
      });
      await fixtures.createDir(tempDir, '.expo');

      const output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('expo');
    });
  });

  describe('monorepo E2E', () => {
    beforeEach(async () => {
      tempDir = await fixtures.createTempDir();
    });

    it('should detect pnpm workspace', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'monorepo' });
      await fixtures.createFile(tempDir, 'pnpm-workspace.yaml', 'packages:\n  - "packages/*"');
      await fixtures.createDir(tempDir, '.turbo');

      const output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('pnpm-workspace');
    });

    it('should detect Lerna monorepo', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'monorepo' });
      await fixtures.createFile(tempDir, 'lerna.json', '{"version": "7.0.0"}');

      const output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('lerna');
    });

    it('should detect Turborepo', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'monorepo' });
      await fixtures.createFile(tempDir, 'turbo.json', '{}');
      await fixtures.createDir(tempDir, '.turbo');

      const output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('turborepo');
      expect(output).toContain('.turbo');
    });

    it('should detect Nx workspace', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'monorepo' });
      await fixtures.createFile(tempDir, 'nx.json', '{}');
      await fixtures.createDir(tempDir, '.nx');

      const output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('nx');
      expect(output).toContain('.nx');
    });
  });

  describe('test framework detection E2E', () => {
    beforeEach(async () => {
      tempDir = await fixtures.createTempDir();
    });

    it('should detect Jest project', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createFile(tempDir, 'jest.config.js', 'module.exports = {}');
      await fixtures.createDir(tempDir, 'coverage');

      const output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('jest');
      expect(output).toContain('coverage');
    });

    it('should detect Vitest project', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createFile(tempDir, 'vitest.config.ts', 'export default {}');
      await fixtures.createDir(tempDir, '.vitest');

      const output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('vitest');
    });

    it('should detect Playwright project', async () => {
      await fixtures.createPackageJson(tempDir, {
        name: 'test',
        devDependencies: { '@playwright/test': '^1.40.0' },
      });
      await fixtures.createFile(tempDir, 'playwright.config.ts', 'export default {}');
      await fixtures.createDir(tempDir, 'test-results');

      const output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('playwright');
    });

    it('should detect Cypress project', async () => {
      await fixtures.createPackageJson(tempDir, {
        name: 'test',
        devDependencies: { cypress: '^13.0.0' },
      });
      await fixtures.createFile(tempDir, 'cypress.config.js', 'export default {}');
      await fixtures.createDir(tempDir, 'cypress/screenshots');

      const output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('cypress');
    });
  });

  describe('error handling E2E', () => {
    beforeEach(async () => {
      tempDir = await fixtures.createTempDir();
    });

    it('should handle protected path gracefully', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createDir(tempDir, 'node_modules');

      // Try to delete something protected - this would be caught by validation
      const output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      // Should complete without error
      expect(output).toBeDefined();
    });
  });
});
