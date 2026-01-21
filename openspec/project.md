# Project Context

## Purpose
Node.js project cleanup CLI tool (`nclean`) that intelligently detects project types and safely cleans artifacts with rigorous test coverage.

## Tech Stack
- TypeScript (strict mode)
- Node.js >=18.0.0
- Vitest (testing framework)
- Commander (CLI framework)
- rimraf (cross-platform deletion)
- fast-glob (file matching)

## Project Conventions

### Code Style
- Prettier for formatting (single quotes, semicolons, 2-space tabs)
- ESLint with TypeScript rules
- Absolute imports from project root (`src/`, `tests/`)

### Architecture Patterns
- **Separation of concerns**: CLI layer (`src/cli/`) vs core logic (`src/core/`)
- **Safety first**: All delete operations go through validation
- **Dry-run mandatory**: Every operation supports dry-run mode
- **Framework-driven detection**: Config files > Dependencies > Directory structure

### Testing Strategy
- **TDD approach**: Tests written before or alongside implementation
- **Unit tests**: Test individual functions in isolation (140 tests)
- **E2E tests**: Test full CLI behavior (27 tests)
- **Test utilities**: Reusable fixtures and assertions in `tests/helpers/`
- **Coverage goal**: All code paths tested, especially dry-run behavior

### Git Workflow
- Feature branches for major changes
- Conventional commit messages
- OpenSpec for specification-driven development

## Domain Context

### Framework Detection
The tool detects 15+ web frameworks and 4 test frameworks by scanning:
1. Configuration files (`next.config.js`, `vite.config.ts`, etc.)
2. package.json dependencies
3. Monorepo configuration files

### Clean Targets
Each framework maps to specific cleanable directories:
- **Common**: `node_modules`, `.eslintcache`, `.prettiercache`, `*.log`
- **Build outputs**: `dist/`, `.next/`, `.nuxt/`, `build/`, etc.
- **Caches**: `.cache/`, `.turbo/`, `.nx/`, etc.
- **Test outputs**: `coverage/`, `.jest/`, `test-results/`, etc.

### Safety Mechanisms
- Protected paths (`/`, `/home`, `/Users`, `$HOME`) never deleted
- Path traversal validation prevents escaping project root
- Dry-run mode shows what would be deleted without touching files
- Confirmation prompts (unless `--force` is used)

## Important Constraints
- **No statistics**: Disk space analysis intentionally excluded (too expensive)
- **No config files**: Tool works out of the box, no `.ncleanrc` needed
- **Node.js only**: Target is specifically Node.js projects
- **Cross-platform**: Must work on macOS, Linux, Windows

## External Dependencies
- **commander**: CLI argument parsing
- **rimraf**: Cross-platform recursive deletion
- **fast-glob**: Fast file pattern matching
- **picocolors**: Terminal colors
- **prompts**: Interactive prompts
