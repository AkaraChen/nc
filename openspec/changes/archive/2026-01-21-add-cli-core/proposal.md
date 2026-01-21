# Change: Add CLI Core with TDD-Driven Clean Operations

## Why

Node.js projects accumulate large amounts of artifacts (node_modules, build outputs, caches) that waste disk space. Existing solutions either lack framework-aware detection or don't provide comprehensive coverage. We need a CLI tool that intelligently detects project types and safely cleans artifacts with rigorous test coverage.

## What Changes

- Add core CLI framework with command parsing and execution
- Add framework detection system (Next.js, Vite, Nuxt, etc.)
- Add clean operations with mandatory dry-run mode
- Add safety mechanisms (protected paths, confirmations)
- Add comprehensive test suite (unit + E2E) following TDD principles

**BREAKING**: None (new project)

## Impact

- Affected specs:
  - **cli-core** (new) - Command structure, argument parsing, output formatting
  - **clean-operations** (new) - Deletion operations, dry-run enforcement, safety checks
  - **framework-detection** (new) - Config file scanning, dependency analysis
- Affected code: New codebase (src/, tests/)
