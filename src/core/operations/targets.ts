import fs from 'node:fs/promises';
import path from 'node:path';
import fastGlob from 'fast-glob';

/**
 * Clean target type
 */
export interface CleanTarget {
  path: string;
  type: 'dir' | 'glob' | 'file';
  category: 'deps' | 'build' | 'cache' | 'test';
  description: string;
}

/**
 * Result of target discovery
 */
export interface DiscoveryResult {
  targets: CleanTarget[];
  projectRoot: string;
}

/**
 * Framework and project type information
 */
export interface ProjectInfo {
  frameworks: string[];
  testFrameworks: string[];
  packageManager?: string;
  isMonorepo: boolean;
  monorepoType?: string;
  hasTypeScript: boolean;
}

/**
 * Common clean targets that apply to all Node.js projects
 */
const COMMON_TARGETS: CleanTarget[] = [
  { path: 'node_modules', type: 'dir', category: 'deps', description: 'Dependencies' },
  { path: '.eslintcache', type: 'file', category: 'cache', description: 'ESLint cache' },
  { path: '.prettiercache', type: 'file', category: 'cache', description: 'Prettier cache' },
  { path: 'tsconfig.tsbuildinfo', type: 'file', category: 'cache', description: 'TypeScript build info' },
  { path: '*.log', type: 'glob', category: 'cache', description: 'Log files' },
];

/**
 * Framework-specific clean targets
 */
const FRAMEWORK_TARGETS: Record<string, CleanTarget[]> = {
  next: [
    { path: '.next', type: 'dir', category: 'build', description: 'Next.js build output' },
    { path: 'out', type: 'dir', category: 'build', description: 'Next.js static export' },
  ],
  nuxt: [
    { path: '.nuxt', type: 'dir', category: 'build', description: 'Nuxt build output' },
    { path: '.output', type: 'dir', category: 'build', description: 'Nuxt output' },
    { path: 'dist', type: 'dir', category: 'build', description: 'Nuxt dist' },
  ],
  vite: [
    { path: 'dist', type: 'dir', category: 'build', description: 'Vite build output' },
    { path: '.vite', type: 'dir', category: 'cache', description: 'Vite cache' },
  ],
  webpack: [
    { path: 'dist', type: 'dir', category: 'build', description: 'Webpack output' },
    { path: 'build', type: 'dir', category: 'build', description: 'Webpack output' },
  ],
  cra: [
    { path: 'build', type: 'dir', category: 'build', description: 'CRA build output' },
  ],
  gatsby: [
    { path: '.cache', type: 'dir', category: 'cache', description: 'Gatsby cache' },
    { path: 'public', type: 'dir', category: 'build', description: 'Gatsby output' },
  ],
  remix: [
    { path: '.cache', type: 'dir', category: 'cache', description: 'Remix cache' },
    { path: 'build', type: 'dir', category: 'build', description: 'Remix build' },
    { path: 'public/build', type: 'dir', category: 'build', description: 'Remix public build' },
  ],
  astro: [
    { path: 'dist', type: 'dir', category: 'build', description: 'Astro output' },
    { path: '.astro', type: 'dir', category: 'cache', description: 'Astro cache' },
  ],
  sveltekit: [
    { path: '.svelte-kit', type: 'dir', category: 'build', description: 'SvelteKit output' },
    { path: 'build', type: 'dir', category: 'build', description: 'SvelteKit build' },
  ],
  nestjs: [
    { path: 'dist', type: 'dir', category: 'build', description: 'NestJS build' },
  ],
  electron: [
    { path: 'dist', type: 'dir', category: 'build', description: 'Electron build' },
    { path: 'out', type: 'dir', category: 'build', description: 'Electron output' },
    { path: 'release', type: 'dir', category: 'build', description: 'Electron release' },
  ],
  tauri: [
    { path: 'src-tauri/target', type: 'dir', category: 'build', description: 'Tauri target' },
  ],
  'react-native': [
    { path: 'android/build', type: 'dir', category: 'build', description: 'Android build' },
    { path: 'ios/build', type: 'dir', category: 'build', description: 'iOS build' },
    { path: '.expo', type: 'dir', category: 'cache', description: 'Expo cache' },
  ],
  expo: [
    { path: '.expo', type: 'dir', category: 'cache', description: 'Expo cache' },
    { path: 'dist', type: 'dir', category: 'build', description: 'Expo output' },
  ],
  storybook: [
    { path: 'storybook-static', type: 'dir', category: 'build', description: 'Storybook output' },
  ],
};

/**
 * Test framework clean targets
 */
const TEST_FRAMEWORK_TARGETS: Record<string, CleanTarget[]> = {
  jest: [
    { path: '.jest', type: 'dir', category: 'test', description: 'Jest cache' },
    { path: 'coverage', type: 'dir', category: 'test', description: 'Coverage reports' },
  ],
  vitest: [
    { path: '.vitest', type: 'dir', category: 'test', description: 'Vitest cache' },
    { path: 'coverage', type: 'dir', category: 'test', description: 'Coverage reports' },
  ],
  playwright: [
    { path: 'test-results', type: 'dir', category: 'test', description: 'Playwright results' },
    { path: 'playwright-report', type: 'dir', category: 'test', description: 'Playwright report' },
  ],
  cypress: [
    { path: '.cypress', type: 'dir', category: 'test', description: 'Cypress cache' },
    { path: 'cypress/screenshots', type: 'dir', category: 'test', description: 'Cypress screenshots' },
    { path: 'cypress/videos', type: 'dir', category: 'test', description: 'Cypress videos' },
  ],
};

/**
 * Monorepo-specific targets
 */
const MONOREPO_TARGETS: Record<string, CleanTarget[]> = {
  turborepo: [
    { path: '.turbo', type: 'dir', category: 'cache', description: 'Turborepo cache' },
  ],
  nx: [
    { path: '.nx', type: 'dir', category: 'cache', description: 'Nx cache' },
  ],
};

/**
 * Discovers cleanable targets based on project info
 *
 * @param projectRoot - Root directory of the project
 * @param projectInfo - Information about the project
 * @returns Discovery result with targets
 */
export async function discoverTargets(
  projectRoot: string,
  projectInfo: ProjectInfo,
): Promise<DiscoveryResult> {
  const targets: CleanTarget[] = [];

  // Add common targets
  for (const target of COMMON_TARGETS) {
    if (await targetExists(projectRoot, target)) {
      targets.push(target);
    }
  }

  // Add framework-specific targets
  for (const framework of projectInfo.frameworks) {
    const frameworkTargets = FRAMEWORK_TARGETS[framework];
    if (frameworkTargets) {
      for (const target of frameworkTargets) {
        if (await targetExists(projectRoot, target)) {
          targets.push(target);
        }
      }
    }
  }

  // Add test framework targets
  for (const testFramework of projectInfo.testFrameworks) {
    const testTargets = TEST_FRAMEWORK_TARGETS[testFramework];
    if (testTargets) {
      for (const target of testTargets) {
        if (await targetExists(projectRoot, target)) {
          targets.push(target);
        }
      }
    }
  }

  // Add monorepo targets
  if (projectInfo.isMonorepo && projectInfo.monorepoType) {
    const monorepoTargets = MONOREPO_TARGETS[projectInfo.monorepoType];
    if (monorepoTargets) {
      for (const target of monorepoTargets) {
        if (await targetExists(projectRoot, target)) {
          targets.push(target);
        }
      }
    }
  }

  return {
    targets,
    projectRoot,
  };
}

/**
 * Checks if a target exists in the filesystem
 *
 * @param projectRoot - Project root directory
 * @param target - Target to check
 * @returns True if target exists
 */
async function targetExists(projectRoot: string, target: CleanTarget): Promise<boolean> {
  const fullPath = path.join(projectRoot, target.path);

  if (target.type === 'glob') {
    const matches = await fastGlob(target.path, { cwd: projectRoot, onlyFiles: true });
    return matches.length > 0;
  }

  try {
    const stats = await fs.stat(fullPath);
    if (target.type === 'dir') {
      return stats.isDirectory();
    }
    return stats.isFile();
  } catch {
    return false;
  }
}

/**
 * Filters targets by category
 *
 * @param targets - All targets
 * @param category - Category to filter by
 * @returns Filtered targets
 */
export function filterByCategory(targets: CleanTarget[], category: string): CleanTarget[] {
  return targets.filter((t) => t.category === category);
}

/**
 * Filters targets by exclusion patterns
 *
 * @param targets - All targets
 * @param exclusions - Glob patterns to exclude
 * @param projectRoot - Project root directory
 * @returns Filtered targets
 */
export async function filterByExclusions(
  targets: CleanTarget[],
  exclusions: string[],
  projectRoot: string,
): Promise<CleanTarget[]> {
  const excludedPathsList = await fastGlob(exclusions, {
    cwd: projectRoot,
    onlyFiles: false,
    absolute: false,
  });

  return targets.filter((target) => {
    const normalizedTarget = target.path.replace(/\\/g, '/');
    return !excludedPathsList.includes(normalizedTarget) &&
      !excludedPathsList.some((ex) => normalizedTarget.startsWith(ex.replace(/\\/g, '/')));
  });
}
