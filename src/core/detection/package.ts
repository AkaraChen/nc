import fs from 'node:fs/promises';
import path from 'node:path';

/**
 * Package.json structure (partial)
 */
interface PackageJson {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  workspaces?: string[] | { packages: string[] };
  name?: string;
  version?: string;
}

/**
 * Framework detection from package.json dependencies
 */
export async function detectFromDependencies(projectRoot: string): Promise<string[]> {
  const pkgPath = path.join(projectRoot, 'package.json');

  try {
    const content = await fs.readFile(pkgPath, 'utf-8');
    const pkg: PackageJson = JSON.parse(content);

    const allDeps = {
      ...pkg.dependencies,
      ...pkg.devDependencies,
    };

    const detected: string[] = [];

    // Framework detection patterns
    const frameworkPatterns: Record<string, RegExp[]> = {
      next: [/^next$/],
      nuxt: [/^nuxt$/],
      'react-native': [/^react-native$/],
      expo: [/^expo$/],
      gatsby: [/^gatsby$/],
      cra: [/^react-scripts$/],
      remix: [/^@remix-run\//],
      sveltekit: [/^@sveltejs\/kit$/],
      nestjs: [/^@nestjs\/core$/, /^@nestjs\/common$/],
      electron: [/^electron$/],
      tauri: [/^@tauri-apps\//],
      vue: [/^vue$/],
      angular: [/^@angular\//],
      svelte: [/^svelte$/],
      solid: [/^solid-js$/],
      astro: [/^astro$/],
    };

    for (const [framework, patterns] of Object.entries(frameworkPatterns)) {
      for (const depName of Object.keys(allDeps)) {
        for (const pattern of patterns) {
          if (pattern.test(depName)) {
            detected.push(framework);
            break;
          }
        }
        if (detected.includes(framework)) break;
      }
    }

    return detected;
  } catch {
    return [];
  }
}

/**
 * Detects test frameworks from dependencies
 */
export async function detectTestFrameworksFromDeps(projectRoot: string): Promise<string[]> {
  const pkgPath = path.join(projectRoot, 'package.json');

  try {
    const content = await fs.readFile(pkgPath, 'utf-8');
    const pkg: PackageJson = JSON.parse(content);

    const allDeps = {
      ...pkg.dependencies,
      ...pkg.devDependencies,
    };

    const detected: string[] = [];

    const testPatterns: Record<string, RegExp[]> = {
      jest: [/^jest$/, /^@jest\//],
      vitest: [/^vitest$/],
      playwright: [/^@playwright\/test$/],
      cypress: [/^cypress$/],
      mocha: [/^mocha$/],
      jasmine: [/^jasmine$/],
      ava: [/^ava$/],
    };

    for (const [framework, patterns] of Object.entries(testPatterns)) {
      for (const depName of Object.keys(allDeps)) {
        for (const pattern of patterns) {
          if (pattern.test(depName)) {
            detected.push(framework);
            break;
          }
        }
        if (detected.includes(framework)) break;
      }
    }

    return detected;
  } catch {
    return [];
  }
}

/**
 * Detects package manager from lock files
 *
 * Priority: pnpm > yarn > npm
 */
export async function detectPackageManager(projectRoot: string): Promise<string | undefined> {
  const lockfiles = [
    { name: 'pnpm', file: 'pnpm-lock.yaml' },
    { name: 'yarn', file: 'yarn.lock' },
    { name: 'npm', file: 'package-lock.json' },
  ];

  for (const { name, file } of lockfiles) {
    const lockPath = path.join(projectRoot, file);
    try {
      await fs.access(lockPath);
      return name;
    } catch {
      // Lockfile doesn't exist
    }
  }

  return undefined;
}

/**
 * Detects monorepo configuration
 */
export async function detectMonorepo(projectRoot: string): Promise<{
  isMonorepo: boolean;
  type?: string;
}> {
  const monorepoConfigs: Record<string, string> = {
    'pnpm-workspace': 'pnpm-workspace.yaml',
    lerna: 'lerna.json',
    turborepo: 'turbo.json',
    nx: 'nx.json',
  };

  for (const [type, configFile] of Object.entries(monorepoConfigs)) {
    const configPath = path.join(projectRoot, configFile);
    try {
      await fs.access(configPath);
      return { isMonorepo: true, type };
    } catch {
      // Config doesn't exist
    }
  }

  // Check for npm/yarn workspaces in package.json
  const pkgPath = path.join(projectRoot, 'package.json');
  try {
    const content = await fs.readFile(pkgPath, 'utf-8');
    const pkg: PackageJson = JSON.parse(content);
    if (pkg.workspaces) {
      return { isMonorepo: true, type: 'workspace' };
    }
  } catch {
    // Not a monorepo
  }

  return { isMonorepo: false };
}

/**
 * Checks if project is a Node.js project
 */
export async function isNodeProject(projectRoot: string): Promise<boolean> {
  const pkgPath = path.join(projectRoot, 'package.json');
  try {
    await fs.access(pkgPath);
    return true;
  } catch {
    return false;
  }
}
