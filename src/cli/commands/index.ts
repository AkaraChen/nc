import type { Command } from 'commander';
import path from 'node:path';
import { detectProject } from '../../core/detection/index.js';
import { discoverTargets, filterByCategory, batchDelete, filterByExclusions } from '../../core/operations/index.js';
import { validateSafePath } from '../../core/safety.js';
import { printDryRunBanner, printDetection, printTargets, printResults, printError } from '../output.js';

/**
 * Common options for clean commands
 */
export interface CleanOptions {
  dryRun: boolean;
  force: boolean;
  verbose: boolean;
  quiet: boolean;
  recursive?: boolean;
  depth?: number;
  exclude?: string[];
}

/**
 * Default clean command handler
 */
export async function handleClean(
  projectRoot: string,
  options: CleanOptions,
): Promise<number> {
  try {
    // Detect project
    const detection = await detectProject(projectRoot);

    if (!detection.isNodeProject) {
      printError('Not a Node.js project (no package.json found)');
      return 1;
    }

    if (!options.quiet) {
      printDetection(detection);
    }

    // Discover targets
    const discovery = await discoverTargets(projectRoot, detection);

    if (discovery.targets.length === 0) {
      if (!options.quiet) {
        console.log('Nothing to clean');
      }
      return 0;
    }

    // Filter by category (default: all)
    let targets = discovery.targets;

    // Apply exclusions if any
    if (options.exclude && options.exclude.length > 0) {
      targets = await filterByExclusions(targets, options.exclude, projectRoot);
    }

    if (targets.length === 0) {
      if (!options.quiet) {
        console.log('No targets after applying filters');
      }
      return 0;
    }

    if (!options.quiet) {
      printTargets(targets);
    }

    // Dry run mode
    if (options.dryRun && !options.quiet) {
      printDryRunBanner();
    }

    // Prepare delete targets with validation
    const deleteTargets = targets.map((target) => ({
      path: target.path,
      type: target.type === 'dir' ? ('dir' as const) : ('file' as const),
      validation: validateSafePath(target.path, { projectRoot }),
    }));

    // Execute deletion
    const result = await batchDelete(deleteTargets, {
      dryRun: options.dryRun,
      projectRoot,
    });

    if (!options.quiet) {
      printResults(result, options.dryRun);
    }

    return result.failureCount > 0 && !options.dryRun ? 1 : 0;
  } catch (error) {
    printError(error instanceof Error ? error.message : String(error));
    return 1;
  }
}

/**
 * Clean dependencies only
 */
export async function handleCleanDeps(
  projectRoot: string,
  options: CleanOptions,
): Promise<number> {
  try {
    const detection = await detectProject(projectRoot);

    if (!detection.isNodeProject) {
      printError('Not a Node.js project (no package.json found)');
      return 1;
    }

    const discovery = await discoverTargets(projectRoot, detection);
    const targets = filterByCategory(discovery.targets, 'deps');

    if (targets.length === 0) {
      if (!options.quiet) {
        console.log('No dependencies to clean');
      }
      return 0;
    }

    if (!options.quiet) {
      printTargets(targets);
    }

    if (options.dryRun && !options.quiet) {
      printDryRunBanner();
    }

    const deleteTargets = targets.map((target) => ({
      path: target.path,
      type: target.type === 'dir' ? ('dir' as const) : ('file' as const),
      validation: validateSafePath(target.path, { projectRoot }),
    }));

    const result = await batchDelete(deleteTargets, {
      dryRun: options.dryRun,
      projectRoot,
    });

    if (!options.quiet) {
      printResults(result, options.dryRun);
    }

    return result.failureCount > 0 && !options.dryRun ? 1 : 0;
  } catch (error) {
    printError(error instanceof Error ? error.message : String(error));
    return 1;
  }
}

/**
 * Clean build outputs only
 */
export async function handleCleanBuild(
  projectRoot: string,
  options: CleanOptions,
): Promise<number> {
  try {
    const detection = await detectProject(projectRoot);

    if (!detection.isNodeProject) {
      printError('Not a Node.js project (no package.json found)');
      return 1;
    }

    const discovery = await discoverTargets(projectRoot, detection);
    const targets = filterByCategory(discovery.targets, 'build');

    if (targets.length === 0) {
      if (!options.quiet) {
        console.log('No build outputs to clean');
      }
      return 0;
    }

    if (!options.quiet) {
      printTargets(targets);
    }

    if (options.dryRun && !options.quiet) {
      printDryRunBanner();
    }

    const deleteTargets = targets.map((target) => ({
      path: target.path,
      type: target.type === 'dir' ? ('dir' as const) : ('file' as const),
      validation: validateSafePath(target.path, { projectRoot }),
    }));

    const result = await batchDelete(deleteTargets, {
      dryRun: options.dryRun,
      projectRoot,
    });

    if (!options.quiet) {
      printResults(result, options.dryRun);
    }

    return result.failureCount > 0 && !options.dryRun ? 1 : 0;
  } catch (error) {
    printError(error instanceof Error ? error.message : String(error));
    return 1;
  }
}

/**
 * Clean caches only
 */
export async function handleCleanCache(
  projectRoot: string,
  options: CleanOptions,
): Promise<number> {
  try {
    const detection = await detectProject(projectRoot);

    if (!detection.isNodeProject) {
      printError('Not a Node.js project (no package.json found)');
      return 1;
    }

    const discovery = await discoverTargets(projectRoot, detection);
    const targets = filterByCategory(discovery.targets, 'cache');

    if (targets.length === 0) {
      if (!options.quiet) {
        console.log('No caches to clean');
      }
      return 0;
    }

    if (!options.quiet) {
      printTargets(targets);
    }

    if (options.dryRun && !options.quiet) {
      printDryRunBanner();
    }

    const deleteTargets = targets.map((target) => ({
      path: target.path,
      type: target.type === 'dir' ? ('dir' as const) : ('file' as const),
      validation: validateSafePath(target.path, { projectRoot }),
    }));

    const result = await batchDelete(deleteTargets, {
      dryRun: options.dryRun,
      projectRoot,
    });

    if (!options.quiet) {
      printResults(result, options.dryRun);
    }

    return result.failureCount > 0 && !options.dryRun ? 1 : 0;
  } catch (error) {
    printError(error instanceof Error ? error.message : String(error));
    return 1;
  }
}
