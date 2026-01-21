#!/usr/bin/env node
import { Command } from 'commander';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  handleClean,
  handleCleanDeps,
  handleCleanBuild,
  handleCleanCache,
  type CleanOptions,
} from './cli/commands/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const program = new Command();

program
  .name('nclean')
  .description('Node.js project cleanup CLI tool')
  .version('0.0.1');

// Common options function
function addCommonOptions(cmd: Command): Command {
  return cmd
    .option('-d, --dry-run', 'Preview what would be deleted without actually deleting')
    .option('-f, --force', 'Skip confirmation prompts')
    .option('-v, --verbose', 'Show detailed output')
    .option('-q, --quiet', 'Suppress non-error output')
    .option('-r, --recursive', 'Process subdirectories (monorepo)')
    .option('--depth <number>', 'Depth for recursive mode', '3')
    .option('--exclude <patterns...>', 'Exclude specific paths');
}

// Default command (clean all)
addCommonOptions(
  program.argument('[path]', 'Project path', process.cwd()).action(
    async (projectPath: string, options: CleanOptions) => {
      const exitCode = await handleClean(projectPath, options);
      process.exit(exitCode);
    },
  ),
);

// Clean dependencies
addCommonOptions(
  program
    .command('deps [path]')
    .description('Clean dependencies (node_modules)')
    .action(async (projectPath: string, options: CleanOptions) => {
      const exitCode = await handleCleanDeps(projectPath || process.cwd(), options);
      process.exit(exitCode);
    }),
);

// Clean build outputs
addCommonOptions(
  program
    .command('build [path]')
    .description('Clean build outputs')
    .action(async (projectPath: string, options: CleanOptions) => {
      const exitCode = await handleCleanBuild(projectPath || process.cwd(), options);
      process.exit(exitCode);
    }),
);

// Clean caches
addCommonOptions(
  program
    .command('cache [path]')
    .description('Clean cache directories and files')
    .action(async (projectPath: string, options: CleanOptions) => {
      const exitCode = await handleCleanCache(projectPath || process.cwd(), options);
      process.exit(exitCode);
    }),
);

program.parse();
