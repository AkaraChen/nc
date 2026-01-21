import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { detectFromConfig, detectTypeScript, detectTestFrameworksFromConfig } from '../../../src/core/detection/config.js';
import { fixtures } from '../../helpers/fixtures.js';

describe('detectFromConfig', () => {
  let tempDir: string;

  beforeEach(async () => {
    tempDir = await fixtures.createTempDir();
  });

  afterEach(async () => {
    await fixtures.cleanup();
  });

  it('should detect Next.js from next.config.js', async () => {
    await fixtures.createFile(tempDir, 'next.config.js', 'module.exports = {}');
    const result = await detectFromConfig(tempDir);
    expect(result).toHaveLength(1);
    expect(result[0].framework).toBe('next');
    expect(result[0].source).toBe('config-file');
  });

  it('should detect Next.js from next.config.ts', async () => {
    await fixtures.createFile(tempDir, 'next.config.ts', 'export default {}');
    const result = await detectFromConfig(tempDir);
    expect(result).toHaveLength(1);
    expect(result[0].framework).toBe('next');
  });

  it('should detect Next.js from next.config.mjs', async () => {
    await fixtures.createFile(tempDir, 'next.config.mjs', 'export default {}');
    const result = await detectFromConfig(tempDir);
    expect(result).toHaveLength(1);
    expect(result[0].framework).toBe('next');
  });

  it('should detect Nuxt from nuxt.config.js', async () => {
    await fixtures.createFile(tempDir, 'nuxt.config.js', 'export default {}');
    const result = await detectFromConfig(tempDir);
    expect(result).toHaveLength(1);
    expect(result[0].framework).toBe('nuxt');
  });

  it('should detect Nuxt from nuxt.config.ts', async () => {
    await fixtures.createFile(tempDir, 'nuxt.config.ts', 'export default {}');
    const result = await detectFromConfig(tempDir);
    expect(result).toHaveLength(1);
    expect(result[0].framework).toBe('nuxt');
  });

  it('should detect Vite from vite.config.js', async () => {
    await fixtures.createFile(tempDir, 'vite.config.js', 'export default {}');
    const result = await detectFromConfig(tempDir);
    expect(result).toHaveLength(1);
    expect(result[0].framework).toBe('vite');
  });

  it('should detect Vite from vite.config.ts', async () => {
    await fixtures.createFile(tempDir, 'vite.config.ts', 'export default {}');
    const result = await detectFromConfig(tempDir);
    expect(result).toHaveLength(1);
    expect(result[0].framework).toBe('vite');
  });

  it('should detect Vite from vite.config.mjs', async () => {
    await fixtures.createFile(tempDir, 'vite.config.mjs', 'export default {}');
    const result = await detectFromConfig(tempDir);
    expect(result).toHaveLength(1);
    expect(result[0].framework).toBe('vite');
  });

  it('should detect Webpack from webpack.config.js', async () => {
    await fixtures.createFile(tempDir, 'webpack.config.js', 'module.exports = {}');
    const result = await detectFromConfig(tempDir);
    expect(result).toHaveLength(1);
    expect(result[0].framework).toBe('webpack');
  });

  it('should detect Webpack from webpack.config.ts', async () => {
    await fixtures.createFile(tempDir, 'webpack.config.ts', 'export default {}');
    const result = await detectFromConfig(tempDir);
    expect(result).toHaveLength(1);
    expect(result[0].framework).toBe('webpack');
  });

  it('should detect Gatsby from gatsby-config.js', async () => {
    await fixtures.createFile(tempDir, 'gatsby-config.js', 'module.exports = {}');
    const result = await detectFromConfig(tempDir);
    expect(result).toHaveLength(1);
    expect(result[0].framework).toBe('gatsby');
  });

  it('should detect Remix from remix.config.js', async () => {
    await fixtures.createFile(tempDir, 'remix.config.js', 'export default {}');
    const result = await detectFromConfig(tempDir);
    expect(result).toHaveLength(1);
    expect(result[0].framework).toBe('remix');
  });

  it('should detect Astro from astro.config.js', async () => {
    await fixtures.createFile(tempDir, 'astro.config.js', 'export default {}');
    const result = await detectFromConfig(tempDir);
    expect(result).toHaveLength(1);
    expect(result[0].framework).toBe('astro');
  });

  it('should detect Astro from astro.config.ts', async () => {
    await fixtures.createFile(tempDir, 'astro.config.ts', 'export default {}');
    const result = await detectFromConfig(tempDir);
    expect(result).toHaveLength(1);
    expect(result[0].framework).toBe('astro');
  });

  it('should detect SvelteKit from svelte.config.js', async () => {
    await fixtures.createFile(tempDir, 'svelte.config.js', 'export default {}');
    const result = await detectFromConfig(tempDir);
    expect(result).toHaveLength(1);
    expect(result[0].framework).toBe('sveltekit');
  });

  it('should detect NestJS from nest-cli.json', async () => {
    await fixtures.createFile(tempDir, 'nest-cli.json', '{}');
    const result = await detectFromConfig(tempDir);
    expect(result).toHaveLength(1);
    expect(result[0].framework).toBe('nestjs');
  });

  it('should detect Tauri from tauri.conf.json', async () => {
    await fixtures.createFile(tempDir, 'tauri.conf.json', '{}');
    const result = await detectFromConfig(tempDir);
    expect(result).toHaveLength(1);
    expect(result[0].framework).toBe('tauri');
  });

  it('should detect multiple frameworks when multiple configs exist', async () => {
    await fixtures.createFile(tempDir, 'next.config.js', 'module.exports = {}');
    await fixtures.createFile(tempDir, 'jest.config.js', 'module.exports = {}');
    const result = await detectFromConfig(tempDir);
    expect(result).toHaveLength(2);
    expect(result.map((r) => r.framework)).toContain('next');
  });

  it('should return empty array when no config files exist', async () => {
    const result = await detectFromConfig(tempDir);
    expect(result).toHaveLength(0);
  });
});

describe('detectTypeScript', () => {
  let tempDir: string;

  beforeEach(async () => {
    tempDir = await fixtures.createTempDir();
  });

  afterEach(async () => {
    await fixtures.cleanup();
  });

  it('should detect TypeScript from tsconfig.json', async () => {
    await fixtures.createFile(tempDir, 'tsconfig.json', '{}');
    const result = await detectTypeScript(tempDir);
    expect(result).toBe(true);
  });

  it('should return false when tsconfig.json does not exist', async () => {
    const result = await detectTypeScript(tempDir);
    expect(result).toBe(false);
  });
});

describe('detectTestFrameworksFromConfig', () => {
  let tempDir: string;

  beforeEach(async () => {
    tempDir = await fixtures.createTempDir();
  });

  afterEach(async () => {
    await fixtures.cleanup();
  });

  it('should detect Jest from jest.config.js', async () => {
    await fixtures.createFile(tempDir, 'jest.config.js', 'module.exports = {}');
    const result = await detectTestFrameworksFromConfig(tempDir);
    expect(result).toContain('jest');
  });

  it('should detect Jest from jest.config.ts', async () => {
    await fixtures.createFile(tempDir, 'jest.config.ts', 'export default {}');
    const result = await detectTestFrameworksFromConfig(tempDir);
    expect(result).toContain('jest');
  });

  it('should detect Vitest from vitest.config.ts', async () => {
    await fixtures.createFile(tempDir, 'vitest.config.ts', 'export default {}');
    const result = await detectTestFrameworksFromConfig(tempDir);
    expect(result).toContain('vitest');
  });

  it('should detect Playwright from playwright.config.ts', async () => {
    await fixtures.createFile(tempDir, 'playwright.config.ts', 'export default {}');
    const result = await detectTestFrameworksFromConfig(tempDir);
    expect(result).toContain('playwright');
  });

  it('should detect Cypress from cypress.config.js', async () => {
    await fixtures.createFile(tempDir, 'cypress.config.js', 'export default {}');
    const result = await detectTestFrameworksFromConfig(tempDir);
    expect(result).toContain('cypress');
  });

  it('should detect multiple test frameworks', async () => {
    await fixtures.createFile(tempDir, 'jest.config.js', 'module.exports = {}');
    await fixtures.createFile(tempDir, 'vitest.config.ts', 'export default {}');
    const result = await detectTestFrameworksFromConfig(tempDir);
    expect(result).toContain('jest');
    expect(result).toContain('vitest');
  });

  it('should return empty array when no test configs exist', async () => {
    const result = await detectTestFrameworksFromConfig(tempDir);
    expect(result).toHaveLength(0);
  });
});
