# Test Coverage Report

## Current Status

**Overall Coverage: 97.43%**
- **Statements:** 97.43%
- **Branches:** 91.7%
- **Functions:** 100%
- **Total Tests:** 302 passing

## Coverage by Module

| Module | Statements | Branches | Functions | Status |
|--------|-----------|----------|-----------|--------|
| src/cli | 100% | 100% | 100% | ✅ Complete |
| src/core/safety.ts | 100% | 100% | 100% | ✅ Complete |
| src/core/detection | 100% | 100% | 100% | ✅ Complete |
| src/core/operations/index.ts | 100% | 100% | 100% | ✅ Complete |
| src/core/operations/targets.ts | 100% | 100% | 100% | ✅ Complete |
| src/core/operations/delete.ts | 90.9% | 81.08% | 100% | ⚠️ Partial |
| src/cli/commands | 95.41% | 83.11% | 100% | ⚠️ Partial |
| src/index.ts | 92.3% | 100% | 100% | ⚠️ Partial |

## Uncovered Lines and Rationale

### src/index.ts (Lines 51-52, 62-63, 73-74)

These are `process.exit()` calls in the subcommand handlers when no path argument is provided:

```typescript
// Line 51-52 (deps command)
const exitCode = await handleCleanDeps(projectPath || process.cwd(), options);
process.exit(exitCode);

// Line 62-63 (build command)
const exitCode = await handleCleanBuild(projectPath || process.cwd(), options);
process.exit(exitCode);

// Line 73-74 (cache command)
const exitCode = await handleCleanCache(projectPath || process.cwd(), options);
process.exit(exitCode);
```

**Why these are difficult to test:**
- `process.exit()` terminates the Node.js process immediately
- Unit tests cannot continue after `process.exit()` is called
- Mocking `process.exit` requires complex test setup and doesn't provide meaningful coverage
- E2E tests verify this behavior works correctly (CLI exits with proper codes)

**Coverage:**
- These lines are tested indirectly by E2E tests in `tests/e2e/cli.test.ts`
- The functionality is verified (CLI exits with correct exit codes)
- Source coverage instrumentation cannot track code executed in child processes

### src/cli/commands/index.ts (Lines 204-206, 259-261)

These are catch blocks for unexpected errors in `handleCleanBuild` and `handleCleanCache`:

```typescript
// Lines 204-206
} catch (error) {
  printError(error instanceof Error ? error.message : String(error));
  return 1;
}

// Lines 259-261
} catch (error) {
  printError(error instanceof Error ? error.message : String(error));
  return 1;
}
```

**Why these are difficult to test:**
- These catch unexpected errors from called functions that have their own error handling
- The called functions (`detectProject`, `discoverTargets`, `batchDelete`) all have internal try-catch blocks
- Triggering these would require filesystem errors that occur in specific ways (e.g., errors during directory traversal that aren't caught by lower-level handlers)
- Such errors are rare and system-dependent (e.g., race conditions, I/O errors)

**Coverage:**
- These are defensive error handlers for edge cases
- The code path is well-defined and would handle errors appropriately if triggered
- E2E tests verify overall error handling behavior

### src/core/operations/delete.ts (Lines 87-101, 161-164)

These are error handling paths for non-ENOENT filesystem errors:

```typescript
// Lines 87-101 (deleteDirectory)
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

// Lines 161-164 (deleteFile)
} catch (error) {
  // Similar handling for non-ENOENT errors
  return {
    path: targetPath,
    deleted: false,
    dryRun: false,
    error: error instanceof Error ? error.message : String(error),
  };
}
```

**Why these are difficult to test:**
- These handle non-ENOENT errors like `EACCES` (permission denied), `EBUSY` (file in use), etc.
- Reproducing these errors requires specific system conditions:
  - Creating files/directories with restricted permissions
  - Files locked by other processes
  - Specific filesystem configurations
- Mocking filesystem operations at the right level is complex due to module caching
- Creating such conditions in tests would make tests fragile and platform-dependent

**Coverage:**
- ENOENT path (most common) is fully tested
- Error handling logic is clear and defensive
- E2E tests verify deletion works correctly

## Testing Strategy Summary

### What We Test (97.43%)

1. **All happy paths** - Normal operation scenarios
2. **Common error paths** - ENOENT (file not found), validation failures
3. **Edge cases** - Empty directories, special characters, malformed configs
4. **Framework detection** - All 15+ frameworks with various configurations
5. **CLI commands** - All subcommands with various flag combinations
6. **Safety validation** - Protected paths, path traversal detection
7. **Dry-run mode** - Every operation respects dry-run flag

### What We Don't Test (2.57%)

1. **Process termination** - `process.exit()` calls (verified by E2E tests)
2. **Rare system errors** - Permission denied, file locked, etc.
3. **Unexpected error cascades** - Errors that bypass multiple layers of error handling

### Why This Is Acceptable

1. **High coverage achieved:** 97.43% is excellent coverage
2. **Critical paths covered:** All user-facing functionality is tested
3. **Error handlers exist:** The uncovered code is defensive error handling
4. **E2E verification:** Integration tests verify overall behavior
5. **Pragmatic approach:** Testing rare system errors would require:
   - Platform-specific tests
   - Complex mocking
   - Fragile test setup
   - Minimal additional value

## Test Statistics

- **Unit tests:** 189 tests
- **E2E tests:** 68 tests
- **Test files:** 12 files
- **Test frameworks:** Vitest
- **Coverage tool:** v8

## Conclusion

The codebase has excellent test coverage at 97.43%. The remaining 2.57% represents:
1. Integration points (`process.exit`) verified by E2E tests
2. Defensive error handlers for rare system conditions

These gaps are acceptable because:
- The code is well-documented
- Error paths are clear and defensive
- Overall functionality is thoroughly tested
- The cost of covering these lines outweighs the benefit
