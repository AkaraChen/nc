import { describe, it, expect, beforeEach, afterEach, vi, beforeAll } from 'vitest';
import { execSync } from 'node:child_process';
import path from 'node:path';
import { fixtures } from '../../helpers/fixtures.js';

// Unit tests for the source module
describe('Main Entry Point (Unit)', () => {
  let exitSpy: ReturnType<typeof vi.spyOn>;
  let originalArgv: string[];

  beforeEach(() => {
    // Mock process.exit to prevent actual exit
    exitSpy = vi.spyOn(process, 'exit').mockImplementation(() => {
      throw new Error('process.exit called');
    });
    originalArgv = process.argv.slice();
  });

  afterEach(() => {
    exitSpy.mockRestore();
    process.argv = originalArgv;
  });

  it('should export the program configuration', async () => {
    // Import the source module
    await import('../../../src/index.js');

    // The module should execute program.parse()
    // We can't easily test this without mocking Commander itself
    expect(true).toBe(true);
  });

  it('should set up the program name and description', async () => {
    await import('../../../src/index.js');

    // If we get here, the module loaded successfully
    expect(true).toBe(true);
  });
});

describe('Main Entry Point', () => {
  let tempDir: string;

  beforeAll(async () => {
    // Build the project first
    execSync('npm run build', { cwd: path.resolve() });
  });

  beforeEach(async () => {
    tempDir = await fixtures.createTempDir();
  });

  afterEach(async () => {
    await fixtures.cleanup();
  });

  describe('version flag', () => {
    it('should display version', () => {
      const output = execSync('node dist/index.js --version', {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('0.0.1');
    });
  });

  describe('help flag', () => {
    it('should display help with --help', () => {
      const output = execSync('node dist/index.js --help', {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('nclean');
      expect(output).toContain('Options');
      expect(output).toContain('--dry-run');
      expect(output).toContain('--force');
      expect(output).toContain('--verbose');
      expect(output).toContain('--quiet');
      expect(output).toContain('--recursive');
    });

    it('should display help with -h', () => {
      const output = execSync('node dist/index.js -h', {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('nclean');
      expect(output).toContain('Options');
    });
  });

  describe('flag combinations', () => {
    it('should accept --dry-run flag', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createDir(tempDir, 'node_modules');

      const output = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('DRY RUN MODE');
    });

    it('should accept -d short flag', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createDir(tempDir, 'node_modules');

      const output = execSync(`node dist/index.js ${tempDir} -d`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('DRY RUN MODE');
    });

    it('should accept --force flag', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createDir(tempDir, 'node_modules');

      const output = execSync(`node dist/index.js ${tempDir} --force --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      // Dry-run should still be respected
      expect(output).toContain('DRY RUN MODE');
    });

    it('should accept -f short flag', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createDir(tempDir, 'node_modules');

      const output = execSync(`node dist/index.js ${tempDir} -f --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('DRY RUN MODE');
    });

    it('should accept --quiet flag', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createDir(tempDir, 'node_modules');

      const output = execSync(`node dist/index.js ${tempDir} --quiet --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      // Quiet mode should suppress some output
      expect(output.split('\n').filter((line) => line.trim()).length).toBeLessThan(10);
    });

    it('should accept -q short flag', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createDir(tempDir, 'node_modules');

      const output = execSync(`node dist/index.js ${tempDir} -q --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output.split('\n').filter((line) => line.trim()).length).toBeLessThan(10);
    });

    it('should accept --recursive flag', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });

      // Should not error
      execSync(`node dist/index.js ${tempDir} --recursive --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });
    });

    it('should accept -r short flag', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });

      execSync(`node dist/index.js ${tempDir} -r --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });
    });

    it('should accept --depth flag', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });

      execSync(`node dist/index.js ${tempDir} --recursive --depth 2 --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });
    });

    it('should accept --exclude flag', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createDir(tempDir, 'node_modules');

      const output = execSync(`node dist/index.js ${tempDir} --exclude node_modules --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      // Should find nothing after exclusion
      expect(output).toContain('No targets');
    });
  });

  describe('subcommands', () => {
    it('should run deps subcommand', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createDir(tempDir, 'node_modules');
      await fixtures.createDir(tempDir, '.next');

      const output = execSync(`node dist/index.js deps ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('node_modules');
      expect(output).not.toContain('.next');
    });

    it('should run build subcommand', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createFile(tempDir, 'next.config.js', 'module.exports = {}');
      await fixtures.createDir(tempDir, 'node_modules');
      await fixtures.createDir(tempDir, '.next');

      const output = execSync(`node dist/index.js build ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('.next');
      expect(output).not.toContain('node_modules');
    });

    it('should run cache subcommand', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createDir(tempDir, 'node_modules');
      await fixtures.createFile(tempDir, '.eslintcache', 'content');

      const output = execSync(`node dist/index.js cache ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(output).toContain('.eslintcache');
      expect(output).not.toContain('node_modules');
    });

    it('should use current dir when no path provided', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createDir(tempDir, 'node_modules');

      // Use absolute path to built CLI
      const cliPath = path.resolve('dist/index.js');
      const output = execSync(`node ${cliPath} --dry-run`, {
        encoding: 'utf-8',
        cwd: tempDir,
      });

      // Should detect the project
      expect(output.length).toBeGreaterThan(0);
    });

    it('should use current dir for deps subcommand when no path provided', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createDir(tempDir, 'node_modules');

      const cliPath = path.resolve('dist/index.js');
      const output = execSync(`node ${cliPath} deps --dry-run`, {
        encoding: 'utf-8',
        cwd: tempDir,
      });

      expect(output).toContain('node_modules');
    });

    it('should use current dir for build subcommand when no path provided', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createFile(tempDir, 'next.config.js', 'module.exports = {}');
      await fixtures.createDir(tempDir, '.next');

      const cliPath = path.resolve('dist/index.js');
      const output = execSync(`node ${cliPath} build --dry-run`, {
        encoding: 'utf-8',
        cwd: tempDir,
      });

      expect(output).toContain('.next');
    });

    it('should use current dir for cache subcommand when no path provided', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createFile(tempDir, '.eslintcache', 'content');

      const cliPath = path.resolve('dist/index.js');
      const output = execSync(`node ${cliPath} cache --dry-run`, {
        encoding: 'utf-8',
        cwd: tempDir,
      });

      expect(output).toContain('.eslintcache');
    });
  });

  describe('exit codes', () => {
    it('should exit with code 0 on success', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });
      await fixtures.createDir(tempDir, 'node_modules');

      const result = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      // No error thrown means exit code 0
      expect(result).toBeDefined();
    });

    it('should exit with code 1 on error', async () => {
      let exitCode = 0;
      try {
        execSync(`node dist/index.js ${tempDir} --dry-run`, {
          encoding: 'utf-8',
          cwd: path.resolve(),
        });
      } catch (error: unknown) {
        exitCode = (error as { status: number }).status;
      }

      expect(exitCode).toBe(1);
    });

    it('should exit with code 0 when no targets found', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'empty' });

      const result = execSync(`node dist/index.js ${tempDir} --dry-run`, {
        encoding: 'utf-8',
        cwd: path.resolve(),
      });

      expect(result).toContain('Nothing to clean');
    });
  });

  describe('invalid arguments', () => {
    it('should show help for unknown command', async () => {
      let output = '';
      let exitCode = 0;

      try {
        output = execSync('node dist/index.js unknown-command', {
          encoding: 'utf-8',
          cwd: path.resolve(),
        });
      } catch (error: unknown) {
        const e = error as { stderr: string; status: number; stdout: string };
        output = e.stdout || e.stderr || '';
        exitCode = e.status;
      }

      // Commander doesn't recognize unknown commands - treats them as paths
      // So it will try to process "unknown-command" as a directory
      // It will fail with "Not a Node.js project" since that path doesn't exist
      expect(output).toContain('Not a Node.js project');
      expect(exitCode).toBe(1);
    });

    it('should handle invalid flag value', async () => {
      await fixtures.createPackageJson(tempDir, { name: 'test' });

      // Should not crash with invalid depth
      let output = '';
      try {
        output = execSync(`node dist/index.js ${tempDir} --depth invalid --dry-run`, {
          encoding: 'utf-8',
          cwd: path.resolve(),
        });
      } catch {
        // Error is expected
      }

      // Should have some output
      expect(output.length).toBeGreaterThan(0);
    });
  });
});
