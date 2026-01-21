import fs from 'node:fs/promises';
import path from 'node:path';

/**
 * Detection result for a framework
 */
export interface FrameworkDetection {
  framework: string;
  source: 'config-file' | 'dependencies';
}

/**
 * Configuration file patterns for framework detection
 */
const CONFIG_PATTERNS: Record<string, string[]> = {
  next: ['next.config.js', 'next.config.mjs', 'next.config.ts'],
  nuxt: ['nuxt.config.js', 'nuxt.config.ts'],
  vite: ['vite.config.js', 'vite.config.ts', 'vite.config.mjs'],
  webpack: ['webpack.config.js', 'webpack.config.ts'],
  rollup: ['rollup.config.js', 'rollup.config.ts'],
  esbuild: ['esbuild.config.js', 'esbuild.config.ts'],
  parcel: ['.parcelrc', 'parcel.config.js'],
  gatsby: ['gatsby-config.js', 'gatsby-config.ts', 'gatsby-config.mjs'],
  remix: ['remix.config.js', 'remix.config.ts'],
  astro: ['astro.config.js', 'astro.config.ts', 'astro.config.mjs'],
  sveltekit: ['svelte.config.js'],
  nestjs: ['nest-cli.json'],
  tauri: ['tauri.conf.json', 'tauri.config.json'],
  rails: [], // Detected only via dependencies
  jest: ['jest.config.js', 'jest.config.ts', 'jest.config.mjs', 'jest.config.cjs'],
  vitest: ['vitest.config.js', 'vitest.config.ts', 'vitest.config.mjs'],
  playwright: ['playwright.config.js', 'playwright.config.ts'],
  cypress: ['cypress.config.js', 'cypress.config.ts', 'cypress.config.mjs', 'cypress.config.cjs'],
};

/**
 * Detects frameworks based on configuration files
 *
 * @param projectRoot - Root directory of the project
 * @returns Array of detected frameworks
 */
export async function detectFromConfig(projectRoot: string): Promise<FrameworkDetection[]> {
  const detected: FrameworkDetection[] = [];

  for (const [framework, patterns] of Object.entries(CONFIG_PATTERNS)) {
    for (const pattern of patterns) {
      const configPath = path.join(projectRoot, pattern);
      try {
        await fs.access(configPath);
        detected.push({ framework, source: 'config-file' });
        break; // Found this framework, don't check other patterns
      } catch {
        // Config doesn't exist, continue
      }
    }
  }

  return detected;
}

/**
 * Detects TypeScript based on tsconfig.json
 *
 * @param projectRoot - Root directory of the project
 * @returns True if TypeScript is detected
 */
export async function detectTypeScript(projectRoot: string): Promise<boolean> {
  const tsconfigPath = path.join(projectRoot, 'tsconfig.json');
  try {
    await fs.access(tsconfigPath);
    return true;
  } catch {
    return false;
  }
}

/**
 * Detects test frameworks based on configuration files
 *
 * @param projectRoot - Root directory of the project
 * @returns Array of detected test frameworks
 */
export async function detectTestFrameworksFromConfig(projectRoot: string): Promise<string[]> {
  const testConfigPatterns: Record<string, string[]> = {
    jest: ['jest.config.js', 'jest.config.ts', 'jest.config.mjs', 'jest.config.cjs'],
    vitest: ['vitest.config.js', 'vitest.config.ts', 'vitest.config.mjs'],
    playwright: ['playwright.config.js', 'playwright.config.ts'],
    cypress: ['cypress.config.js', 'cypress.config.ts', 'cypress.config.mjs', 'cypress.config.cjs'],
  };

  const detected: string[] = [];

  for (const [framework, patterns] of Object.entries(testConfigPatterns)) {
    for (const pattern of patterns) {
      const configPath = path.join(projectRoot, pattern);
      try {
        await fs.access(configPath);
        detected.push(framework);
        break;
      } catch {
        // Config doesn't exist
      }
    }
  }

  return detected;
}
