import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  detectFromDependencies,
  detectTestFrameworksFromDeps,
  detectPackageManager,
  detectMonorepo,
  isNodeProject,
} from '../../../src/core/detection/package.js';
import { fixtures } from '../../helpers/fixtures.js';

describe('detectFromDependencies', () => {
  let tempDir: string;

  beforeEach(async () => {
    tempDir = await fixtures.createTempDir();
  });

  afterEach(async () => {
    await fixtures.cleanup();
  });

  it('should detect Next.js from dependencies', async () => {
    await fixtures.createPackageJson(tempDir, {
      dependencies: { next: '^14.0.0' },
    });
    const result = await detectFromDependencies(tempDir);
    expect(result).toContain('next');
  });

  it('should detect Next.js from devDependencies', async () => {
    await fixtures.createPackageJson(tempDir, {
      devDependencies: { next: '^14.0.0' },
    });
    const result = await detectFromDependencies(tempDir);
    expect(result).toContain('next');
  });

  it('should detect React Native from dependencies', async () => {
    await fixtures.createPackageJson(tempDir, {
      dependencies: { 'react-native': '^0.72.0' },
    });
    const result = await detectFromDependencies(tempDir);
    expect(result).toContain('react-native');
  });

  it('should detect Expo from dependencies', async () => {
    await fixtures.createPackageJson(tempDir, {
      dependencies: { expo: '^49.0.0' },
    });
    const result = await detectFromDependencies(tempDir);
    expect(result).toContain('expo');
  });

  it('should detect Gatsby from dependencies', async () => {
    await fixtures.createPackageJson(tempDir, {
      dependencies: { gatsby: '^5.0.0' },
    });
    const result = await detectFromDependencies(tempDir);
    expect(result).toContain('gatsby');
  });

  it('should detect CRA from react-scripts', async () => {
    await fixtures.createPackageJson(tempDir, {
      dependencies: { 'react-scripts': '^5.0.0' },
    });
    const result = await detectFromDependencies(tempDir);
    expect(result).toContain('cra');
  });

  it('should detect Remix from @remix-run/* dependencies', async () => {
    await fixtures.createPackageJson(tempDir, {
      dependencies: { '@remix-run/node': '^2.0.0' },
    });
    const result = await detectFromDependencies(tempDir);
    expect(result).toContain('remix');
  });

  it('should detect SvelteKit from @sveltejs/kit', async () => {
    await fixtures.createPackageJson(tempDir, {
      devDependencies: { '@sveltejs/kit': '^2.0.0' },
    });
    const result = await detectFromDependencies(tempDir);
    expect(result).toContain('sveltekit');
  });

  it('should detect NestJS from @nestjs/core', async () => {
    await fixtures.createPackageJson(tempDir, {
      dependencies: { '@nestjs/core': '^10.0.0' },
    });
    const result = await detectFromDependencies(tempDir);
    expect(result).toContain('nestjs');
  });

  it('should detect Electron from electron dependency', async () => {
    await fixtures.createPackageJson(tempDir, {
      devDependencies: { electron: '^28.0.0' },
    });
    const result = await detectFromDependencies(tempDir);
    expect(result).toContain('electron');
  });

  it('should detect Tauri from @tauri-apps/* dependencies', async () => {
    await fixtures.createPackageJson(tempDir, {
      dependencies: { '@tauri-apps/api': '^1.5.0' },
    });
    const result = await detectFromDependencies(tempDir);
    expect(result).toContain('tauri');
  });

  it('should detect Vue from vue dependency', async () => {
    await fixtures.createPackageJson(tempDir, {
      dependencies: { vue: '^3.3.0' },
    });
    const result = await detectFromDependencies(tempDir);
    expect(result).toContain('vue');
  });

  it('should detect Astro from astro dependency', async () => {
    await fixtures.createPackageJson(tempDir, {
      dependencies: { astro: '^3.0.0' },
    });
    const result = await detectFromDependencies(tempDir);
    expect(result).toContain('astro');
  });

  it('should return empty array when no framework dependencies exist', async () => {
    await fixtures.createPackageJson(tempDir, {
      dependencies: { lodash: '^4.17.0' },
    });
    const result = await detectFromDependencies(tempDir);
    expect(result).toHaveLength(0);
  });

  it('should handle missing package.json', async () => {
    const result = await detectFromDependencies(tempDir);
    expect(result).toHaveLength(0);
  });
});

describe('detectTestFrameworksFromDeps', () => {
  let tempDir: string;

  beforeEach(async () => {
    tempDir = await fixtures.createTempDir();
  });

  afterEach(async () => {
    await fixtures.cleanup();
  });

  it('should detect Jest from jest dependency', async () => {
    await fixtures.createPackageJson(tempDir, {
      devDependencies: { jest: '^29.0.0' },
    });
    const result = await detectTestFrameworksFromDeps(tempDir);
    expect(result).toContain('jest');
  });

  it('should detect Vitest from vitest dependency', async () => {
    await fixtures.createPackageJson(tempDir, {
      devDependencies: { vitest: '^1.0.0' },
    });
    const result = await detectTestFrameworksFromDeps(tempDir);
    expect(result).toContain('vitest');
  });

  it('should detect Playwright from @playwright/test', async () => {
    await fixtures.createPackageJson(tempDir, {
      devDependencies: { '@playwright/test': '^1.40.0' },
    });
    const result = await detectTestFrameworksFromDeps(tempDir);
    expect(result).toContain('playwright');
  });

  it('should detect Cypress from cypress dependency', async () => {
    await fixtures.createPackageJson(tempDir, {
      devDependencies: { cypress: '^13.0.0' },
    });
    const result = await detectTestFrameworksFromDeps(tempDir);
    expect(result).toContain('cypress');
  });

  it('should return empty array when no test framework dependencies exist', async () => {
    await fixtures.createPackageJson(tempDir, {
      dependencies: { lodash: '^4.17.0' },
    });
    const result = await detectTestFrameworksFromDeps(tempDir);
    expect(result).toHaveLength(0);
  });
});

describe('detectPackageManager', () => {
  let tempDir: string;

  beforeEach(async () => {
    tempDir = await fixtures.createTempDir();
  });

  afterEach(async () => {
    await fixtures.cleanup();
  });

  it('should detect pnpm from pnpm-lock.yaml', async () => {
    await fixtures.createFile(tempDir, 'pnpm-lock.yaml', '');
    const result = await detectPackageManager(tempDir);
    expect(result).toBe('pnpm');
  });

  it('should detect Yarn from yarn.lock', async () => {
    await fixtures.createFile(tempDir, 'yarn.lock', '');
    const result = await detectPackageManager(tempDir);
    expect(result).toBe('yarn');
  });

  it('should detect npm from package-lock.json', async () => {
    await fixtures.createFile(tempDir, 'package-lock.json', '{}');
    const result = await detectPackageManager(tempDir);
    expect(result).toBe('npm');
  });

  it('should prioritize pnpm over yarn and npm', async () => {
    await fixtures.createFile(tempDir, 'pnpm-lock.yaml', '');
    await fixtures.createFile(tempDir, 'yarn.lock', '');
    await fixtures.createFile(tempDir, 'package-lock.json', '{}');
    const result = await detectPackageManager(tempDir);
    expect(result).toBe('pnpm');
  });

  it('should prioritize yarn over npm', async () => {
    await fixtures.createFile(tempDir, 'yarn.lock', '');
    await fixtures.createFile(tempDir, 'package-lock.json', '{}');
    const result = await detectPackageManager(tempDir);
    expect(result).toBe('yarn');
  });

  it('should return undefined when no lockfile exists', async () => {
    const result = await detectPackageManager(tempDir);
    expect(result).toBeUndefined();
  });
});

describe('detectMonorepo', () => {
  let tempDir: string;

  beforeEach(async () => {
    tempDir = await fixtures.createTempDir();
  });

  afterEach(async () => {
    await fixtures.cleanup();
  });

  it('should detect pnpm workspace from pnpm-workspace.yaml', async () => {
    await fixtures.createFile(tempDir, 'pnpm-workspace.yaml', 'packages:\n  - "packages/*"');
    const result = await detectMonorepo(tempDir);
    expect(result.isMonorepo).toBe(true);
    expect(result.type).toBe('pnpm-workspace');
  });

  it('should detect Lerna from lerna.json', async () => {
    await fixtures.createFile(tempDir, 'lerna.json', '{"version": "7.0.0"}');
    const result = await detectMonorepo(tempDir);
    expect(result.isMonorepo).toBe(true);
    expect(result.type).toBe('lerna');
  });

  it('should detect Turborepo from turbo.json', async () => {
    await fixtures.createFile(tempDir, 'turbo.json', '{}');
    const result = await detectMonorepo(tempDir);
    expect(result.isMonorepo).toBe(true);
    expect(result.type).toBe('turborepo');
  });

  it('should detect Nx from nx.json', async () => {
    await fixtures.createFile(tempDir, 'nx.json', '{}');
    const result = await detectMonorepo(tempDir);
    expect(result.isMonorepo).toBe(true);
    expect(result.type).toBe('nx');
  });

  it('should detect npm workspace from package.json workspaces', async () => {
    await fixtures.createPackageJson(tempDir, {
      workspaces: ['packages/*'],
    });
    const result = await detectMonorepo(tempDir);
    expect(result.isMonorepo).toBe(true);
    expect(result.type).toBe('workspace');
  });

  it('should detect npm workspace from package.json workspaces object', async () => {
    await fixtures.createPackageJson(tempDir, {
      workspaces: { packages: ['packages/*'] },
    });
    const result = await detectMonorepo(tempDir);
    expect(result.isMonorepo).toBe(true);
    expect(result.type).toBe('workspace');
  });

  it('should return not monorepo when no workspace config exists', async () => {
    await fixtures.createPackageJson(tempDir, { name: 'test' });
    const result = await detectMonorepo(tempDir);
    expect(result.isMonorepo).toBe(false);
    expect(result.type).toBeUndefined();
  });
});

describe('isNodeProject', () => {
  let tempDir: string;

  beforeEach(async () => {
    tempDir = await fixtures.createTempDir();
  });

  afterEach(async () => {
    await fixtures.cleanup();
  });

  it('should return true when package.json exists', async () => {
    await fixtures.createPackageJson(tempDir, { name: 'test' });
    const result = await isNodeProject(tempDir);
    expect(result).toBe(true);
  });

  it('should return false when package.json does not exist', async () => {
    const result = await isNodeProject(tempDir);
    expect(result).toBe(false);
  });
});
