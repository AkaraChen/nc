import pc from 'picocolors';
import type { DeleteResult, BatchDeleteResult } from '../core/operations/index.js';
import type { DetectionResult } from '../core/detection/index.js';

/**
 * Output formatting utilities
 */

/**
 * Prints dry run banner
 */
export function printDryRunBanner(): void {
  console.log(pc.bgYellow(pc.black(' DRY RUN MODE ')));
  console.log(pc.yellow('No files will be deleted\n'));
}

/**
 * Prints detection result
 */
export function printDetection(result: DetectionResult): void {
  console.log(pc.cyan('Detected:'));

  if (result.frameworks.length > 0) {
    for (const framework of result.frameworks) {
      console.log(`  ${pc.green('•')} ${framework}`);
    }
  }

  if (result.testFrameworks.length > 0) {
    for (const testFramework of result.testFrameworks) {
      console.log(`  ${pc.green('•')} ${testFramework} (tests)`);
    }
  }

  if (result.isMonorepo && result.monorepoType) {
    console.log(`  ${pc.blue('•')} ${result.monorepoType} (monorepo)`);
  }

  if (result.packageManager) {
    console.log(`  ${pc.gray('•')} ${result.packageManager}`);
  }

  console.log('');
}

/**
 * Prints targets to be cleaned
 */
export function printTargets(targets: Array<{ path: string; description: string }>): void {
  console.log(pc.cyan('Targets to clean:'));

  for (const target of targets) {
    console.log(`  ${pc.red('✗')} ${target.path} ${pc.gray(`(${target.description})`)}`);
  }

  console.log('');
}

/**
 * Prints delete results
 */
export function printResults(results: BatchDeleteResult, dryRun: boolean): void {
  if (dryRun) {
    console.log(pc.yellow(`Would delete ${results.results.length} item(s)\n`));
  } else {
    const success = results.results.filter((r) => r.deleted).length;
    const failed = results.failureCount;

    if (failed > 0) {
      console.log(pc.red(`Deleted ${success} item(s), ${failed} failed\n`));
    } else {
      console.log(pc.green(`Deleted ${success} item(s)\n`));
    }

    // Print errors if any
    for (const result of results.results) {
      if (result.error) {
        console.log(pc.red(`  Error: ${result.path}: ${result.error}`));
      }
    }
  }
}

/**
 * Prints error message
 */
export function printError(message: string): void {
  console.error(pc.red(`Error: ${message}`));
}

/**
 * Prints warning message
 */
export function printWarning(message: string): void {
  console.warn(pc.yellow(`Warning: ${message}`));
}

/**
 * Prints info message
 */
export function printInfo(message: string): void {
  console.log(pc.cyan(message));
}

/**
 * Prints success message
 */
export function printSuccess(message: string): void {
  console.log(pc.green(message));
}
