# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

<!-- OPENSPEC:START -->
# OpenSpec Instructions

These instructions are for AI assistants working in this project.

Always open `@/openspec/AGENTS.md` when the request:
- Mentions planning or proposals (words like proposal, spec, change, plan)
- Introduces new capabilities, breaking changes, architecture shifts, or big performance/security work
- Sounds ambiguous and you need the authoritative spec before coding

Use `@/openspec/AGENTS.md` to learn:
- How to create and apply change proposals
- Spec format and conventions
- Project structure and guidelines

Keep this managed block so 'openspec update' can refresh the instructions.

<!-- OPENSPEC:END -->

You are a manager and an agent orchestrator. You must never perform implementations yourself; instead, delegate everything to sub-agents or task agents. Break down tasks into ultra-granular steps and establish a PDCA cycle.

---

## Development Commands

```bash
# Build
npm run build          # Compile TypeScript to dist/
npm run dev           # Watch mode compilation

# Testing
npm test              # Run all tests (257 tests, 97.43% coverage)
npm run test:watch    # Watch mode testing
npm run test:unit     # Unit tests only (tests/unit/)
npm run test:e2e      # E2E tests only (tests/e2e/)

# Code Quality
npm run lint          # ESLint on src/ and tests/
npm run format        # Prettier formatting
npm run prepare       # Pre-commit build (fails gracefully)
```

## CLI Usage (after build)

```bash
nclean [path]         # Clean all (default command)
nclean deps [path]    # Clean dependencies only
nclean build [path]   # Clean build outputs only
nclean cache [path]   # Clean caches only

# CLI Flags
-d, --dry-run         # Preview without deleting
-f, --force          # Skip confirmation prompts
-v, --verbose        # Detailed output
-q, --quiet          # Minimal output
-r, --recursive      # Process subdirectories (monorepo)
--depth <number>     # Recursive depth limit (default: 3)
--exclude <patterns> # Exclude specific paths
```

## Project Architecture

```
src/
├── index.ts                    # CLI entry point (Commander.js)
├── cli/
│   ├── commands/               # Command handlers (clean, deps, build, cache)
│   │   └── index.ts
│   └── output.ts               # Formatted console output
└── core/
    ├── safety.ts               # Path validation and protected path checks
    ├── detection/              # Framework detection
    │   ├── index.ts            # Main detection orchestrator
    │   ├── config.ts           # Framework detection from config files
    │   └── package.ts          # Detection from package.json
    └── operations/             # Clean operations
        ├── index.ts
        ├── targets.ts          # Framework-to-target mapping
        └── delete.ts           # Deletion with dry-run support
```

### Three-Tier Detection Priority

The tool detects frameworks by scanning:
1. **Config files** (e.g., `next.config.js`, `vite.config.ts`) - highest priority
2. **Dependencies** (e.g., `"next"` in package.json)
3. **Directory structure** (e.g., `.storybook/` directory)

This detection determines which clean targets apply to a project.

### Safety-First Design

All delete operations flow through `src/core/safety.ts`:
- Protected paths (`/`, `/home`, `/Users`, `$HOME`) never deleted
- Path traversal validation prevents escaping project root
- Dry-run mode mandatory for every operation
- Idempotent operations (ENOENT = success)

### OpenSpec Workflow

Use OpenSpec CLI for specification-driven development:

```bash
openspec list                  # List active changes
openspec list --specs          # List specifications
openspec show [item]           # View change or spec details
openspec validate [change] --strict
openspec archive <change-id> [--yes]   # Archive completed changes
```

**When to create proposals:**
- New features or capabilities
- Breaking changes
- Architecture changes
- Performance/security work

**Skip proposals for:**
- Bug fixes (restore intended behavior)
- Typos, formatting, comments
- Non-breaking dependency updates

See `openspec/AGENTS.md` for complete workflow instructions.

## Code Conventions

- **TypeScript strict mode** with ES2022 target
- **Absolute imports** from project root (`import { foo } from 'core/bar.js'`)
- **Prettier**: single quotes, semicolons, 2-space tabs, 100 char width
- **ESLint** with TypeScript rules

## Testing Strategy

- **TDD approach**: Tests written before or alongside implementation
- **Unit tests** (`tests/unit/`): Test individual functions in isolation
- **E2E tests** (`tests/e2e/`): Test full CLI behavior
- **Test utilities**: Reusable fixtures and assertions in `tests/helpers/`
- **Coverage goal**: All code paths tested, especially dry-run behavior

Current: 257 tests, 97.43% coverage

## Important Constraints

- **No disk space analysis**: Intentionally excluded (too expensive for large node_modules)
- **No config files**: Works out of the box, no `.ncleanrc` needed
- **Cross-platform**: Must work on macOS, Linux, Windows
