import fs from 'node:fs/promises';
import path from 'node:path';
import { rimraf } from 'rimraf';
import type { PathValidationResult } from '../safety.js';

/**
 * Options for delete operations
 */
export interface DeleteOptions {
  dryRun: boolean;
  projectRoot: string;
}

/**
 * Result of a delete operation
 */
export interface DeleteResult {
  path: string;
  deleted: boolean;
  dryRun: boolean;
  error?: string;
}

/**
 * Result of a batch delete operation
 */
export interface BatchDeleteResult {
  results: DeleteResult[];
  successCount: number;
  failureCount: number;
  totalDeleted: number;
}

/**
 * Deletes a directory (with dry-run support)
 *
 * @param targetPath - Path to the directory to delete
 * @param validation - Validation result from validateSafePath
 * @param options - Delete options
 * @returns Delete result
 */
export async function deleteDirectory(
  targetPath: string,
  validation: PathValidationResult,
  options: DeleteOptions,
): Promise<DeleteResult> {
  // Check if path is valid
  if (!validation.valid) {
    return {
      path: targetPath,
      deleted: false,
      dryRun: options.dryRun,
      error: validation.reason || 'Path validation failed',
    };
  }

  const resolvedPath = validation.resolvedPath || targetPath;

  // In dry-run mode, just report what would be deleted
  if (options.dryRun) {
    try {
      await fs.access(resolvedPath);
      return {
        path: targetPath,
        deleted: false,
        dryRun: true,
      };
    } catch {
      // Path doesn't exist, but in dry-run we still report it
      return {
        path: targetPath,
        deleted: false,
        dryRun: true,
      };
    }
  }

  // Actual delete
  try {
    await rimraf(resolvedPath, { glob: false });
    return {
      path: targetPath,
      deleted: true,
      dryRun: false,
    };
  } catch (error) {
    // Check if error is "file not found" - that's still a success (idempotent)
    if (error instanceof Error && ('code' in error) && error.code === 'ENOENT') {
      return {
        path: targetPath,
        deleted: true,
        dryRun: false,
      };
    }
    return {
      path: targetPath,
      deleted: false,
      dryRun: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

/**
 * Deletes a file (with dry-run support)
 *
 * @param targetPath - Path to the file to delete
 * @param validation - Validation result from validateSafePath
 * @param options - Delete options
 * @returns Delete result
 */
export async function deleteFile(
  targetPath: string,
  validation: PathValidationResult,
  options: DeleteOptions,
): Promise<DeleteResult> {
  if (!validation.valid) {
    return {
      path: targetPath,
      deleted: false,
      dryRun: options.dryRun,
      error: validation.reason || 'Path validation failed',
    };
  }

  const resolvedPath = validation.resolvedPath || targetPath;

  if (options.dryRun) {
    try {
      await fs.access(resolvedPath);
      return {
        path: targetPath,
        deleted: false,
        dryRun: true,
      };
    } catch {
      return {
        path: targetPath,
        deleted: false,
        dryRun: true,
      };
    }
  }

  try {
    await fs.unlink(resolvedPath);
    return {
      path: targetPath,
      deleted: true,
      dryRun: false,
    };
  } catch (error) {
    // Check if error is "file not found" - that's still a success (idempotent)
    if (error instanceof Error && ('code' in error) && error.code === 'ENOENT') {
      return {
        path: targetPath,
        deleted: true,
        dryRun: false,
      };
    }
    return {
      path: targetPath,
      deleted: false,
      dryRun: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

/**
 * Deletes multiple targets (with dry-run support)
 *
 * @param targets - Array of targets to delete with their validations
 * @param options - Delete options
 * @returns Batch delete result
 */
export async function batchDelete(
  targets: Array<{ path: string; validation: PathValidationResult; type: 'dir' | 'file' }>,
  options: DeleteOptions,
): Promise<BatchDeleteResult> {
  const results: DeleteResult[] = [];

  for (const target of targets) {
    let result: DeleteResult;

    if (target.type === 'dir') {
      result = await deleteDirectory(target.path, target.validation, options);
    } else {
      result = await deleteFile(target.path, target.validation, options);
    }

    results.push(result);
  }

  // In dry-run mode, success is based on validation (would succeed)
  // In normal mode, success is based on actual deletion
  const successCount = options.dryRun
    ? results.filter((r) => !r.error).length
    : results.filter((r) => r.deleted).length;
  const failureCount = results.filter((r) => r.error).length;
  const totalDeleted = options.dryRun ? 0 : successCount;

  return {
    results,
    successCount,
    failureCount,
    totalDeleted,
  };
}
