import { detectFromConfig, detectTypeScript, detectTestFrameworksFromConfig } from './config.js';
import {
  detectFromDependencies,
  detectTestFrameworksFromDeps,
  detectPackageManager,
  detectMonorepo,
  isNodeProject,
} from './package.js';

/**
 * Complete project detection result
 */
export interface DetectionResult {
  isNodeProject: boolean;
  frameworks: string[];
  testFrameworks: string[];
  packageManager?: string;
  isMonorepo: boolean;
  monorepoType?: string;
  hasTypeScript: boolean;
}

/**
 * Detects all project information
 *
 * @param projectRoot - Root directory of the project
 * @returns Complete detection result
 */
export async function detectProject(projectRoot: string): Promise<DetectionResult> {
  // Check if it's a Node.js project
  const nodeProject = await isNodeProject(projectRoot);

  if (!nodeProject) {
    return {
      isNodeProject: false,
      frameworks: [],
      testFrameworks: [],
      isMonorepo: false,
      hasTypeScript: false,
    };
  }

  // Detect from config files
  const configFrameworks = await detectFromConfig(projectRoot);

  // Detect from dependencies
  const depFrameworks = await detectFromDependencies(projectRoot);

  // Merge and deduplicate frameworks
  const allFrameworks = Array.from(
    new Set([...configFrameworks.map((f) => f.framework), ...depFrameworks]),
  );

  // Detect test frameworks
  const configTestFrameworks = await detectTestFrameworksFromConfig(projectRoot);
  const depTestFrameworks = await detectTestFrameworksFromDeps(projectRoot);
  const allTestFrameworks = Array.from(new Set([...configTestFrameworks, ...depTestFrameworks]));

  // Detect package manager
  const packageManager = await detectPackageManager(projectRoot);

  // Detect monorepo
  const monorepo = await detectMonorepo(projectRoot);

  // Detect TypeScript
  const hasTypeScript = await detectTypeScript(projectRoot);

  return {
    isNodeProject: true,
    frameworks: allFrameworks,
    testFrameworks: allTestFrameworks,
    packageManager,
    isMonorepo: monorepo.isMonorepo,
    monorepoType: monorepo.type,
    hasTypeScript,
  };
}

/**
 * Formats detection result for display
 */
export function formatDetectionResult(result: DetectionResult): string[] {
  const lines: string[] = [];

  if (!result.isNodeProject) {
    lines.push('Not a Node.js project');
    return lines;
  }

  if (result.frameworks.length > 0) {
    lines.push(`Frameworks: ${result.frameworks.join(', ')}`);
  }

  if (result.testFrameworks.length > 0) {
    lines.push(`Test frameworks: ${result.testFrameworks.join(', ')}`);
  }

  if (result.packageManager) {
    lines.push(`Package manager: ${result.packageManager}`);
  }

  if (result.isMonorepo && result.monorepoType) {
    lines.push(`Monorepo: ${result.monorepoType}`);
  }

  if (result.hasTypeScript) {
    lines.push('TypeScript: yes');
  }

  return lines;
}
