import path from 'node:path';
import os from 'node:os';

/**
 * Protected paths that should never be deleted
 */
export const PROTECTED_PATHS = new Set<string>([
  '/',
  '/home',
  '/Users',
  os.homedir(),
]);

/**
 * Options for path validation
 */
export interface PathValidationOptions {
  projectRoot: string;
  allowedPaths?: Set<string>;
}

/**
 * Result of path validation
 */
export interface PathValidationResult {
  valid: boolean;
  reason?: string;
  resolvedPath?: string;
}

/**
 * Validates if a path is safe to delete
 *
 * A path is safe if:
 * 1. It's not in the protected paths list
 * 2. It doesn't resolve outside the project root
 * 3. It doesn't contain path traversal components that escape the project
 *
 * @param targetPath - The path to validate
 * @param options - Validation options
 * @returns Validation result
 */
export function validateSafePath(
  targetPath: string,
  options: PathValidationOptions,
): PathValidationResult {
  // Resolve to absolute path
  const resolvedPath = path.resolve(options.projectRoot, targetPath);

  // Check against protected paths
  for (const protectedPath of PROTECTED_PATHS) {
    if (resolvedPath === protectedPath || resolvedPath.startsWith(protectedPath + path.sep)) {
      return {
        valid: false,
        reason: `Path is protected: ${targetPath}`,
        resolvedPath,
      };
    }
  }

  // Check if path is outside project root
  const resolvedProjectRoot = path.resolve(options.projectRoot);
  const relativePath = path.relative(resolvedProjectRoot, resolvedPath);

  if (relativePath.startsWith('..')) {
    return {
      valid: false,
      reason: `Path escapes project root: ${targetPath}`,
      resolvedPath,
    };
  }

  return {
    valid: true,
    resolvedPath,
  };
}

/**
 * Checks if multiple paths are safe to delete
 *
 * @param targetPaths - Array of paths to validate
 * @param options - Validation options
 * @returns Array of validation results
 */
export function validateSafePaths(
  targetPaths: string[],
  options: PathValidationOptions,
): PathValidationResult[] {
  return targetPaths.map((p) => validateSafePath(p, options));
}
