import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { discoverTargets, filterByCategory, filterByExclusions } from '../../../src/core/operations/targets.js';
import type { ProjectInfo } from '../../../src/core/operations/targets.js';
import { fixtures } from '../../helpers/fixtures.js';

describe('discoverTargets', () => {
  let tempDir: string;

  beforeEach(async () => {
    tempDir = await fixtures.createTempDir();
  });

  afterEach(async () => {
    await fixtures.cleanup();
  });

  it('should discover node_modules directory', async () => {
    await fixtures.createDir(tempDir, 'node_modules');
    await fixtures.createPackageJson(tempDir, { name: 'test' });

    const projectInfo: ProjectInfo = {
      frameworks: [],
      testFrameworks: [],
      isMonorepo: false,
      hasTypeScript: false,
    };

    const result = await discoverTargets(tempDir, projectInfo);

    expect(result.targets.some((t) => t.path === 'node_modules')).toBe(true);
  });

  it('should discover Next.js build outputs when Next.js is detected', async () => {
    await fixtures.createDir(tempDir, '.next');
    await fixtures.createPackageJson(tempDir, { name: 'test' });

    const projectInfo: ProjectInfo = {
      frameworks: ['next'],
      testFrameworks: [],
      isMonorepo: false,
      hasTypeScript: false,
    };

    const result = await discoverTargets(tempDir, projectInfo);

    expect(result.targets.some((t) => t.path === '.next')).toBe(true);
    expect(result.targets.find((t) => t.path === '.next')?.category).toBe('build');
  });

  it('should discover Vite build outputs when Vite is detected', async () => {
    await fixtures.createDir(tempDir, 'dist');
    await fixtures.createPackageJson(tempDir, { name: 'test' });

    const projectInfo: ProjectInfo = {
      frameworks: ['vite'],
      testFrameworks: [],
      isMonorepo: false,
      hasTypeScript: false,
    };

    const result = await discoverTargets(tempDir, projectInfo);

    expect(result.targets.some((t) => t.path === 'dist')).toBe(true);
  });

  it('should discover Nuxt build outputs when Nuxt is detected', async () => {
    await fixtures.createDir(tempDir, '.nuxt');
    await fixtures.createDir(tempDir, '.output');
    await fixtures.createPackageJson(tempDir, { name: 'test' });

    const projectInfo: ProjectInfo = {
      frameworks: ['nuxt'],
      testFrameworks: [],
      isMonorepo: false,
      hasTypeScript: false,
    };

    const result = await discoverTargets(tempDir, projectInfo);

    expect(result.targets.some((t) => t.path === '.nuxt')).toBe(true);
    expect(result.targets.some((t) => t.path === '.output')).toBe(true);
  });

  it('should discover CRA build output when CRA is detected', async () => {
    await fixtures.createDir(tempDir, 'build');
    await fixtures.createPackageJson(tempDir, { name: 'test' });

    const projectInfo: ProjectInfo = {
      frameworks: ['cra'],
      testFrameworks: [],
      isMonorepo: false,
      hasTypeScript: false,
    };

    const result = await discoverTargets(tempDir, projectInfo);

    expect(result.targets.some((t) => t.path === 'build')).toBe(true);
  });

  it('should discover Gatsby outputs when Gatsby is detected', async () => {
    await fixtures.createDir(tempDir, '.cache');
    await fixtures.createDir(tempDir, 'public');
    await fixtures.createPackageJson(tempDir, { name: 'test' });

    const projectInfo: ProjectInfo = {
      frameworks: ['gatsby'],
      testFrameworks: [],
      isMonorepo: false,
      hasTypeScript: false,
    };

    const result = await discoverTargets(tempDir, projectInfo);

    expect(result.targets.some((t) => t.path === '.cache')).toBe(true);
    expect(result.targets.some((t) => t.path === 'public')).toBe(true);
  });

  it('should discover Remix outputs when Remix is detected', async () => {
    await fixtures.createDir(tempDir, '.cache');
    await fixtures.createDir(tempDir, 'build');
    await fixtures.createDir(tempDir, 'public/build');
    await fixtures.createPackageJson(tempDir, { name: 'test' });

    const projectInfo: ProjectInfo = {
      frameworks: ['remix'],
      testFrameworks: [],
      isMonorepo: false,
      hasTypeScript: false,
    };

    const result = await discoverTargets(tempDir, projectInfo);

    expect(result.targets.some((t) => t.path === '.cache')).toBe(true);
    expect(result.targets.some((t) => t.path === 'build')).toBe(true);
    expect(result.targets.some((t) => t.path === 'public/build')).toBe(true);
  });

  it('should discover Astro outputs when Astro is detected', async () => {
    await fixtures.createDir(tempDir, 'dist');
    await fixtures.createDir(tempDir, '.astro');
    await fixtures.createPackageJson(tempDir, { name: 'test' });

    const projectInfo: ProjectInfo = {
      frameworks: ['astro'],
      testFrameworks: [],
      isMonorepo: false,
      hasTypeScript: false,
    };

    const result = await discoverTargets(tempDir, projectInfo);

    expect(result.targets.some((t) => t.path === 'dist')).toBe(true);
    expect(result.targets.some((t) => t.path === '.astro')).toBe(true);
  });

  it('should discover SvelteKit outputs when SvelteKit is detected', async () => {
    await fixtures.createDir(tempDir, '.svelte-kit');
    await fixtures.createDir(tempDir, 'build');
    await fixtures.createPackageJson(tempDir, { name: 'test' });

    const projectInfo: ProjectInfo = {
      frameworks: ['sveltekit'],
      testFrameworks: [],
      isMonorepo: false,
      hasTypeScript: false,
    };

    const result = await discoverTargets(tempDir, projectInfo);

    expect(result.targets.some((t) => t.path === '.svelte-kit')).toBe(true);
    expect(result.targets.some((t) => t.path === 'build')).toBe(true);
  });

  it('should discover NestJS build output when NestJS is detected', async () => {
    await fixtures.createDir(tempDir, 'dist');
    await fixtures.createPackageJson(tempDir, { name: 'test' });

    const projectInfo: ProjectInfo = {
      frameworks: ['nestjs'],
      testFrameworks: [],
      isMonorepo: false,
      hasTypeScript: false,
    };

    const result = await discoverTargets(tempDir, projectInfo);

    expect(result.targets.some((t) => t.path === 'dist')).toBe(true);
  });

  it('should discover Electron outputs when Electron is detected', async () => {
    await fixtures.createDir(tempDir, 'dist');
    await fixtures.createDir(tempDir, 'out');
    await fixtures.createDir(tempDir, 'release');
    await fixtures.createPackageJson(tempDir, { name: 'test' });

    const projectInfo: ProjectInfo = {
      frameworks: ['electron'],
      testFrameworks: [],
      isMonorepo: false,
      hasTypeScript: false,
    };

    const result = await discoverTargets(tempDir, projectInfo);

    expect(result.targets.some((t) => t.path === 'dist')).toBe(true);
    expect(result.targets.some((t) => t.path === 'out')).toBe(true);
    expect(result.targets.some((t) => t.path === 'release')).toBe(true);
  });

  it('should discover Tauri outputs when Tauri is detected', async () => {
    await fixtures.createDir(tempDir, 'src-tauri/target');
    await fixtures.createPackageJson(tempDir, { name: 'test' });

    const projectInfo: ProjectInfo = {
      frameworks: ['tauri'],
      testFrameworks: [],
      isMonorepo: false,
      hasTypeScript: false,
    };

    const result = await discoverTargets(tempDir, projectInfo);

    expect(result.targets.some((t) => t.path === 'src-tauri/target')).toBe(true);
  });

  it('should discover React Native outputs when React Native is detected', async () => {
    await fixtures.createDir(tempDir, 'android/build');
    await fixtures.createDir(tempDir, 'ios/build');
    await fixtures.createDir(tempDir, '.expo');
    await fixtures.createPackageJson(tempDir, { name: 'test' });

    const projectInfo: ProjectInfo = {
      frameworks: ['react-native'],
      testFrameworks: [],
      isMonorepo: false,
      hasTypeScript: false,
    };

    const result = await discoverTargets(tempDir, projectInfo);

    expect(result.targets.some((t) => t.path === 'android/build')).toBe(true);
    expect(result.targets.some((t) => t.path === 'ios/build')).toBe(true);
    expect(result.targets.some((t) => t.path === '.expo')).toBe(true);
  });

  it('should discover Expo outputs when Expo is detected', async () => {
    await fixtures.createDir(tempDir, '.expo');
    await fixtures.createDir(tempDir, 'dist');
    await fixtures.createPackageJson(tempDir, { name: 'test' });

    const projectInfo: ProjectInfo = {
      frameworks: ['expo'],
      testFrameworks: [],
      isMonorepo: false,
      hasTypeScript: false,
    };

    const result = await discoverTargets(tempDir, projectInfo);

    expect(result.targets.some((t) => t.path === '.expo')).toBe(true);
    expect(result.targets.some((t) => t.path === 'dist')).toBe(true);
  });

  it('should discover Storybook output when Storybook is detected', async () => {
    await fixtures.createDir(tempDir, 'storybook-static');
    await fixtures.createPackageJson(tempDir, { name: 'test' });

    const projectInfo: ProjectInfo = {
      frameworks: ['storybook'],
      testFrameworks: [],
      isMonorepo: false,
      hasTypeScript: false,
    };

    const result = await discoverTargets(tempDir, projectInfo);

    expect(result.targets.some((t) => t.path === 'storybook-static')).toBe(true);
  });

  it('should discover test framework outputs', async () => {
    await fixtures.createDir(tempDir, 'coverage');
    await fixtures.createPackageJson(tempDir, { name: 'test' });

    const projectInfo: ProjectInfo = {
      frameworks: [],
      testFrameworks: ['jest'],
      isMonorepo: false,
      hasTypeScript: false,
    };

    const result = await discoverTargets(tempDir, projectInfo);

    expect(result.targets.some((t) => t.path === 'coverage')).toBe(true);
    expect(result.targets.find((t) => t.path === 'coverage')?.category).toBe('test');
  });

  it('should discover Vitest cache', async () => {
    await fixtures.createDir(tempDir, '.vitest');
    await fixtures.createPackageJson(tempDir, { name: 'test' });

    const projectInfo: ProjectInfo = {
      frameworks: [],
      testFrameworks: ['vitest'],
      isMonorepo: false,
      hasTypeScript: false,
    };

    const result = await discoverTargets(tempDir, projectInfo);

    expect(result.targets.some((t) => t.path === '.vitest')).toBe(true);
  });

  it('should discover Playwright outputs', async () => {
    await fixtures.createDir(tempDir, 'test-results');
    await fixtures.createDir(tempDir, 'playwright-report');
    await fixtures.createPackageJson(tempDir, { name: 'test' });

    const projectInfo: ProjectInfo = {
      frameworks: [],
      testFrameworks: ['playwright'],
      isMonorepo: false,
      hasTypeScript: false,
    };

    const result = await discoverTargets(tempDir, projectInfo);

    expect(result.targets.some((t) => t.path === 'test-results')).toBe(true);
    expect(result.targets.some((t) => t.path === 'playwright-report')).toBe(true);
  });

  it('should discover Cypress outputs', async () => {
    await fixtures.createDir(tempDir, '.cypress');
    await fixtures.createDir(tempDir, 'cypress/screenshots');
    await fixtures.createDir(tempDir, 'cypress/videos');
    await fixtures.createPackageJson(tempDir, { name: 'test' });

    const projectInfo: ProjectInfo = {
      frameworks: [],
      testFrameworks: ['cypress'],
      isMonorepo: false,
      hasTypeScript: false,
    };

    const result = await discoverTargets(tempDir, projectInfo);

    expect(result.targets.some((t) => t.path === '.cypress')).toBe(true);
    expect(result.targets.some((t) => t.path === 'cypress/screenshots')).toBe(true);
    expect(result.targets.some((t) => t.path === 'cypress/videos')).toBe(true);
  });

  it('should discover Turborepo cache when monorepo type is turborepo', async () => {
    await fixtures.createDir(tempDir, '.turbo');
    await fixtures.createPackageJson(tempDir, { name: 'test' });

    const projectInfo: ProjectInfo = {
      frameworks: [],
      testFrameworks: [],
      isMonorepo: true,
      monorepoType: 'turborepo',
      hasTypeScript: false,
    };

    const result = await discoverTargets(tempDir, projectInfo);

    expect(result.targets.some((t) => t.path === '.turbo')).toBe(true);
  });

  it('should discover Nx cache when monorepo type is nx', async () => {
    await fixtures.createDir(tempDir, '.nx');
    await fixtures.createPackageJson(tempDir, { name: 'test' });

    const projectInfo: ProjectInfo = {
      frameworks: [],
      testFrameworks: [],
      isMonorepo: true,
      monorepoType: 'nx',
      hasTypeScript: false,
    };

    const result = await discoverTargets(tempDir, projectInfo);

    expect(result.targets.some((t) => t.path === '.nx')).toBe(true);
  });

  it('should return empty list when no targets exist', async () => {
    await fixtures.createPackageJson(tempDir, { name: 'test' });

    const projectInfo: ProjectInfo = {
      frameworks: [],
      testFrameworks: [],
      isMonorepo: false,
      hasTypeScript: false,
    };

    const result = await discoverTargets(tempDir, projectInfo);

    // Only common targets that don't exist
    const existingTargets = result.targets.filter(async (t) => await fixtures.exists(tempDir, t.path));
    expect(existingTargets).toHaveLength(0);
  });

  it('should include project root in result', async () => {
    await fixtures.createPackageJson(tempDir, { name: 'test' });

    const projectInfo: ProjectInfo = {
      frameworks: [],
      testFrameworks: [],
      isMonorepo: false,
      hasTypeScript: false,
    };

    const result = await discoverTargets(tempDir, projectInfo);

    expect(result.projectRoot).toBe(tempDir);
  });
});

describe('filterByCategory', () => {
  it('should filter targets by category', () => {
    const targets = [
      { path: 'node_modules', type: 'dir' as const, category: 'deps' as const, description: 'Dependencies' },
      { path: 'dist', type: 'dir' as const, category: 'build' as const, description: 'Build' },
      { path: '.cache', type: 'dir' as const, category: 'cache' as const, description: 'Cache' },
    ];

    const deps = filterByCategory(targets, 'deps');
    expect(deps).toHaveLength(1);
    expect(deps[0].path).toBe('node_modules');

    const build = filterByCategory(targets, 'build');
    expect(build).toHaveLength(1);
    expect(build[0].path).toBe('dist');

    const cache = filterByCategory(targets, 'cache');
    expect(cache).toHaveLength(1);
    expect(cache[0].path).toBe('.cache');
  });

  it('should return empty array when no targets match category', () => {
    const targets = [
      { path: 'node_modules', type: 'dir' as const, category: 'deps' as const, description: 'Dependencies' },
    ];

    const result = filterByCategory(targets, 'build');
    expect(result).toHaveLength(0);
  });
});

describe('filterByExclusions', () => {
  let tempDir: string;

  beforeEach(async () => {
    tempDir = await fixtures.createTempDir();
  });

  afterEach(async () => {
    await fixtures.cleanup();
  });

  it('should exclude specific paths', async () => {
    await fixtures.createDir(tempDir, 'node_modules');
    await fixtures.createDir(tempDir, 'packages/core/node_modules');

    const targets = [
      { path: 'node_modules', type: 'dir' as const, category: 'deps' as const, description: 'Dependencies' },
      { path: 'packages/core/node_modules', type: 'dir' as const, category: 'deps' as const, description: 'Core deps' },
    ];

    const result = await filterByExclusions(targets, ['packages/core/node_modules'], tempDir);

    expect(result.some((t) => t.path === 'node_modules')).toBe(true);
    expect(result.some((t) => t.path === 'packages/core/node_modules')).toBe(false);
  });

  it('should handle glob exclusion patterns', async () => {
    await fixtures.createDir(tempDir, 'packages/core/node_modules');
    await fixtures.createDir(tempDir, 'packages/ui/node_modules');

    const targets = [
      { path: 'packages/core/node_modules', type: 'dir' as const, category: 'deps' as const, description: 'Core deps' },
      { path: 'packages/ui/node_modules', type: 'dir' as const, category: 'deps' as const, description: 'UI deps' },
    ];

    const result = await filterByExclusions(targets, ['packages/*/node_modules'], tempDir);

    expect(result).toHaveLength(0);
  });

  it('should return all targets when exclusions do not match', async () => {
    await fixtures.createDir(tempDir, 'node_modules');

    const targets = [
      { path: 'node_modules', type: 'dir' as const, category: 'deps' as const, description: 'Dependencies' },
    ];

    const result = await filterByExclusions(targets, ['packages/*'], tempDir);

    expect(result).toHaveLength(1);
  });
});
