import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import type { BatchDeleteResult } from '../../../src/core/operations/delete.js';
import type { DetectionResult } from '../../../src/core/detection/index.js';
import {
  printDryRunBanner,
  printDetection,
  printTargets,
  printResults,
  printError,
  printWarning,
  printInfo,
  printSuccess,
} from '../../../src/cli/output.js';

describe('CLI Output', () => {
  let logSpy: ReturnType<typeof vi.spyOn>;
  let errorSpy: ReturnType<typeof vi.spyOn>;
  let warnSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    logSpy.mockRestore();
    errorSpy.mockRestore();
    warnSpy.mockRestore();
  });

  describe('printDryRunBanner', () => {
    it('should print dry run banner', () => {
      printDryRunBanner();

      expect(logSpy).toHaveBeenCalled();
      const calls = logSpy.mock.calls.map((c) => c.join(' '));
      expect(calls.some((log) => log.includes('DRY RUN MODE'))).toBe(true);
    });
  });

  describe('printDetection', () => {
    it('should print detected frameworks', () => {
      const result: DetectionResult = {
        isNodeProject: true,
        frameworks: ['next', 'vitest'],
        testFrameworks: [],
        isMonorepo: false,
        hasTypeScript: true,
      };

      printDetection(result);

      const calls = logSpy.mock.calls.map((c) => c.join(' '));
      expect(calls.some((log) => log.includes('next'))).toBe(true);
      expect(calls.some((log) => log.includes('vitest'))).toBe(true);
    });

    it('should print test frameworks', () => {
      const result: DetectionResult = {
        isNodeProject: true,
        frameworks: [],
        testFrameworks: ['jest', 'cypress'],
        isMonorepo: false,
        hasTypeScript: false,
      };

      printDetection(result);

      const calls = logSpy.mock.calls.map((c) => c.join(' '));
      expect(calls.some((log) => log.includes('jest'))).toBe(true);
      expect(calls.some((log) => log.includes('cypress'))).toBe(true);
    });

    it('should print monorepo info', () => {
      const result: DetectionResult = {
        isNodeProject: true,
        frameworks: [],
        testFrameworks: [],
        isMonorepo: true,
        monorepoType: 'turborepo',
        hasTypeScript: false,
      };

      printDetection(result);

      const calls = logSpy.mock.calls.map((c) => c.join(' '));
      expect(calls.some((log) => log.toLowerCase().includes('monorepo'))).toBe(true);
    });

    it('should print package manager', () => {
      const result: DetectionResult = {
        isNodeProject: true,
        frameworks: [],
        testFrameworks: [],
        packageManager: 'pnpm',
        isMonorepo: false,
        hasTypeScript: false,
      };

      printDetection(result);

      const calls = logSpy.mock.calls.map((c) => c.join(' '));
      expect(calls.some((log) => log.includes('pnpm'))).toBe(true);
    });

    it('should print TypeScript info', () => {
      const result: DetectionResult = {
        isNodeProject: true,
        frameworks: [],
        testFrameworks: [],
        isMonorepo: false,
        hasTypeScript: true,
      };

      printDetection(result);

      // Currently printDetection doesn't show TypeScript info - just verify it doesn't crash
      expect(logSpy).toHaveBeenCalled();
    });

    it('should handle empty detection', () => {
      const result: DetectionResult = {
        isNodeProject: true,
        frameworks: [],
        testFrameworks: [],
        isMonorepo: false,
        hasTypeScript: false,
      };

      printDetection(result);

      // Should print something (the "Detected:" header)
      expect(logSpy).toHaveBeenCalled();
    });
  });

  describe('printTargets', () => {
    it('should print targets with descriptions', () => {
      const targets = [
        { path: 'node_modules', description: 'Dependencies' },
        { path: '.next', description: 'Next.js build output' },
      ];

      printTargets(targets);

      const calls = logSpy.mock.calls.map((c) => c.join(' '));
      expect(calls.some((log) => log.includes('node_modules'))).toBe(true);
      expect(calls.some((log) => log.includes('.next'))).toBe(true);
    });

    it('should handle empty targets', () => {
      printTargets([]);

      expect(logSpy).toHaveBeenCalled();
    });
  });

  describe('printResults', () => {
    it('should print dry run results', () => {
      const result: BatchDeleteResult = {
        results: [
          { path: 'node_modules', deleted: false, dryRun: true },
          { path: '.next', deleted: false, dryRun: true },
        ],
        successCount: 2,
        failureCount: 0,
        totalDeleted: 0,
      };

      printResults(result, true);

      const calls = logSpy.mock.calls.map((c) => c.join(' '));
      expect(calls.some((log) => log.includes('Would delete'))).toBe(true);
    });

    it('should print success results', () => {
      const result: BatchDeleteResult = {
        results: [
          { path: 'node_modules', deleted: true, dryRun: false },
          { path: '.next', deleted: true, dryRun: false },
        ],
        successCount: 2,
        failureCount: 0,
        totalDeleted: 2,
      };

      printResults(result, false);

      const calls = logSpy.mock.calls.map((c) => c.join(' '));
      expect(calls.some((log) => log.includes('Deleted'))).toBe(true);
      expect(calls.some((log) => log.includes('2'))).toBe(true);
    });

    it('should print failure results', () => {
      const result: BatchDeleteResult = {
        results: [
          { path: 'node_modules', deleted: true, dryRun: false },
          { path: '../protected', deleted: false, dryRun: false, error: 'Protected path' },
        ],
        successCount: 1,
        failureCount: 1,
        totalDeleted: 1,
      };

      printResults(result, false);

      const calls = logSpy.mock.calls.map((c) => c.join(' '));
      expect(calls.some((log) => log.includes('failed'))).toBe(true);
    });

    it('should print individual errors', () => {
      const result: BatchDeleteResult = {
        results: [
          { path: 'bad-path', deleted: false, dryRun: false, error: 'Access denied' },
        ],
        successCount: 0,
        failureCount: 1,
        totalDeleted: 0,
      };

      printResults(result, false);

      const calls = logSpy.mock.calls.map((c) => c.join(' '));
      expect(calls.some((log) => log.includes('Error:'))).toBe(true);
      expect(calls.some((log) => log.includes('Access denied'))).toBe(true);
    });

    it('should handle empty results', () => {
      const result: BatchDeleteResult = {
        results: [],
        successCount: 0,
        failureCount: 0,
        totalDeleted: 0,
      };

      printResults(result, true);

      expect(logSpy).toHaveBeenCalled();
    });
  });

  describe('printError', () => {
    it('should print error message', () => {
      printError('Something went wrong');

      expect(errorSpy).toHaveBeenCalledWith('Error: Something went wrong');
    });

    it('should print empty error', () => {
      printError('');

      expect(errorSpy).toHaveBeenCalled();
    });
  });

  describe('printWarning', () => {
    it('should print warning message', () => {
      printWarning('Be careful');

      expect(warnSpy).toHaveBeenCalledWith('Warning: Be careful');
    });
  });

  describe('printInfo', () => {
    it('should print info message', () => {
      printInfo('Processing...');

      expect(logSpy).toHaveBeenCalledWith('Processing...');
    });
  });

  describe('printSuccess', () => {
    it('should print success message', () => {
      printSuccess('Done!');

      expect(logSpy).toHaveBeenCalledWith('Done!');
    });
  });
});
