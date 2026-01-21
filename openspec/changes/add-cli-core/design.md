# Design: CLI Core with TDD-Driven Clean Operations

## Context

Building a Node.js project cleanup CLI tool (`nclean`) that intelligently detects project types and safely cleans artifacts. Key requirements are:
- Test-Driven Development (TDD) approach
- All operations must support dry-run mode
- Comprehensive unit and E2E test coverage
- No statistics/analysis features (to avoid heavy disk operations)

## Goals / Non-Goals

### Goals
- Fast, reliable cleanup of Node.js project artifacts
- Framework-aware detection (15+ frameworks)
- Safe deletion with protected paths and confirmations
- Monorepo support via recursive mode
- Cross-platform compatibility (macOS, Linux, Windows)

### Non-Goals
- Disk space analysis/statistics (excluded per requirements)
- Global cache cleaning (npm/yarn/pnpm global cache)
- Plugin system (keep it simple)
- Configuration files (opinionated defaults are sufficient)

## Decisions

### Technology Stack

| Component | Choice | Rationale |
|-----------|--------|-----------|
| Language | TypeScript | Type safety, better IDE support, industry standard |
| Test Framework | Vitest | Fast, native ESM, Jest-compatible API |
| CLI Framework | Commander | Proven, widely used, good TypeScript support |
| File Deletion | `rimraf` | Cross-platform recursive delete, handles Windows issues |
| File Matching | `fast-glob` | Faster than glob, good TypeScript support |
| Path Utilities | `node:path` (native) | No need for external deps, native APIs are sufficient |
| Prompts | `prompts` | Lightweight, no deps, good TypeScript types |

**Alternative considered**: Using `inquirer` for prompts - rejected because it's heavier and we only need simple confirmations.

### Project Structure

```
nc/
├── src/
│   ├── cli/              # CLI interface layer
│   │   ├── commands/     # Command handlers
│   │   ├── flags.ts      # Flag definitions
│   │   └── output.ts     # Output formatting
│   ├── core/             # Business logic
│   │   ├── detection/    # Framework detection
│   │   ├── operations/   # Delete operations
│   │   └── safety.ts     # Path validation, protected paths
│   └── index.ts          # Main entry
├── tests/
│   ├── unit/             # Unit tests
│   │   ├── detection/
│   │   ├── operations/
│   │   └── cli/
│   ├── e2e/              # E2E tests
│   ├── fixtures/         # Test fixtures
│   └── helpers/          # Test utilities
└── package.json
```

### Framework Detection Strategy

**Detection priority** (checked in order):
1. Config files in project root (fastest, most reliable)
2. package.json dependencies (fallback)
3. Directory structure (last resort, for existing build outputs)

**Why this order**: Config files are definitive indicators. Dependency scanning is slower but catches edge cases. Directory structure alone is unreliable (build outputs may not exist yet).

### Dry-Run Implementation

**Approach**: Dry-run is a flag passed through the entire call stack, not a separate mode.

```typescript
interface DeleteOptions {
  dryRun: boolean;
  // ... other options
}

interface DeleteResult {
  path: string;
  deleted: boolean;
  dryRun: boolean;
  error?: string;
}
```

**Why**: This approach ensures dry-run behavior is guaranteed to be tested because the code path is identical to real deletion until the final operation.

**TDD benefit**: Tests can verify dry-run behavior by mocking the final delete call, ensuring the flag is always respected.

### Safety Mechanisms

**Protected paths** (hardcoded, never delete):
- `/` (root)
- `/home`
- `/Users`
- `$HOME` (user home directory)
- Any path resolving outside the project root

**Path validation**:
- Resolve all paths to absolute paths
- Check if resolved path starts with project root
- Reject if not

**Why**: Prevents catastrophic mistakes like running `nclean -f` in home directory.

### E2E Test Strategy

**Fixture structure**:
```
tests/fixtures/
├── nextjs-project/       # Real Next.js config
├── vite-project/         # Real Vite config
├── monorepo-pnpm/        # pnpm workspace with subprojects
├── plain-node/           # Simple package.json
└── non-node/             # No package.json (negative test)
```

**E2E execution**:
- Spawn actual Node process with `nclean` command
- Use real temporary directories
- Verify actual file system changes
- Clean up fixtures after each test

**Why**: Unit tests verify logic, E2E tests verify the entire CLI works end-to-end.

### Monorepo Handling

**Detection**: Check for workspace files (pnpm-workspace.yaml, lerna.json, etc.)

**Strategy**: When recursive mode is enabled:
1. Detect workspace type
2. Find all workspace members (from workspace config)
3. Run cleanup on each member independently
4. Aggregate results

**Depth limiting**: Apply `--depth` to prevent runaway recursion in deeply nested structures.

## Risks / Trade-offs

### Risk: Dry-run not respected due to code path divergence
**Mitigation**: Use the same code path for dry-run and real deletion, only branching at the final `rimraf` call. Write unit tests that mock `rimraf` to verify it's never called when `dryRun=true`.

### Risk: Protected path check bypassed by symlinks
**Mitigation**: Use `fs.realpath()` to resolve symlinks before validation. Add tests for symlink edge cases.

### Risk: E2E tests are slow due to file I/O
**Mitigation**: Run unit tests in parallel (Vitest default). Run E2E tests separately and only before commits/releases. Use `fs.rm` with `force: true` for fast cleanup.

### Risk: Windows path handling bugs
**Mitigation**: Use `path` module (not string concatenation). Test on Windows CI or use GitHub Actions with windows-latest runner. Use `rimraf` which handles Windows issues (long paths, locked files).

### Trade-off: No config file support
**Decision**: Oppose adding `.ncleanrc` for now. The tool should work well out of the box. If users have complex needs, they can use shell scripts or wrappers. Can add later if real-world use cases emerge.

## Migration Plan

Not applicable (new project).

## Open Questions

1. **Should we support `--include-lockfiles` to delete package-lock.json, yarn.lock, pnpm-lock.yaml?**
   - **Decision**: Yes, as an explicit opt-in flag (never default). Lock files are valuable and shouldn't be deleted without clear intent.

2. **How should we handle `.git` directory?**
   - **Decision**: Never include in clean targets. Even if it's large, it's never safe to auto-delete. Add explicit check to exclude it.

3. **Should we show file sizes in output?**
   - **Decision**: No. Computing sizes requires traversing entire directory trees, which violates the "no heavy disk operations" requirement. Users can use `du` or similar tools if they need this info.

4. **What's the default behavior for confirmation?**
   - **Decision**: Always require confirmation unless `--force` is used. This is a destructive operation and safety is paramount.

5. **Should we support `--interactive` mode for selecting targets?**
   - **Decision**: Not in MVP. Simple yes/no confirmation is sufficient. Can add later as enhancement if requested.

## Testing Checklist

### Unit Tests (minimum per function)
- [ ] Happy path (normal operation)
- [ ] Dry-run variant
- [ ] Error conditions (file not found, permission denied, etc.)
- [ ] Edge cases (empty input, special characters, etc.)

### E2E Tests (minimum per scenario)
- [ ] Command executes without error
- [ ] Expected files are deleted
- [ ] Unexpected files are preserved
- [ ] Exit code is correct
- [ ] Output is correct (dry-run shows preview, force skips confirmation)
