# Implementation Tasks: Add CLI Core with TDD-Driven Clean Operations

## 1. Project Setup

- [ ] 1.1 Initialize Node.js project with package.json
- [ ] 1.2 Configure TypeScript (tsconfig.json)
- [ ] 1.3 Set up test framework (Vitest)
- [ ] 1.4 Configure ESLint and Prettier
- [ ] 1.5 Create project structure (src/, tests/, src/cli/, src/core/)

## 2. Test Infrastructure Setup

- [ ] 2.1 Create test utilities for fixture management
  - [ ] 2.1.1 Function to create temporary test directories
  - [ ] 2.1.2 Function to create fake project structures
  - [ ] 2.1.3 Function to create fake files and directories
  - [ ] 2.1.4 Function to clean up test fixtures
- [ ] 2.2 Create test helpers for assertions
  - [ ] 2.2.1 Helper to assert file deletion
  - [ ] 2.2.2 Helper to assert directory existence
  - [ ] 2.2.3 Helper to assert dry-run behavior
- [ ] 2.3 Create mock file system utilities for testing

## 3. Framework Detection - Unit Tests

- [ ] 3.1 Write tests for config file detection
  - [ ] 3.1.1 Test detecting Next.js from next.config.js
  - [ ] 3.1.2 Test detecting Next.js from next.config.ts
  - [ ] 3.1.3 Test detecting Nuxt from nuxt.config.js
  - [ ] 3.1.4 Test detecting Vite from vite.config.ts
  - [ ] 3.1.5 Test detecting Webpack from webpack.config.js
  - [ ] 3.1.6 Test detecting multiple frameworks
  - [ ] 3.1.7 Test handling non-existent config files
- [ ] 3.2 Write tests for dependency-based detection
  - [ ] 3.2.1 Test detecting Next.js from package.json dependencies
  - [ ] 3.2.2 Test detecting React Native from dependencies
  - [ ] 3.2.3 Test detecting Gatsby from dependencies
  - [ ] 3.2.4 Test detecting CRA from react-scripts
  - [ ] 3.2.5 Test handling package.json without target dependencies
- [ ] 3.3 Write tests for TypeScript detection
  - [ ] 3.3.1 Test detecting TypeScript from tsconfig.json
  - [ ] 3.3.2 Test handling missing tsconfig.json
- [ ] 3.4 Write tests for test framework detection
  - [ ] 3.4.1 Test detecting Jest from jest.config.js
  - [ ] 3.4.2 Test detecting Vitest from vitest.config.ts
  - [ ] 3.4.3 Test detecting Playwright from playwright.config.ts
  - [ ] 3.4.4 Test detecting Cypress from cypress.config.js
- [ ] 3.5 Write tests for monorepo detection
  - [ ] 3.5.1 Test detecting pnpm workspace from pnpm-workspace.yaml
  - [ ] 3.5.2 Test detecting Lerna from lerna.json
  - [ ] 3.5.3 Test detecting npm workspace from workspaces field
  - [ ] 3.5.4 Test detecting Turborepo from turbo.json
  - [ ] 3.5.5 Test detecting Nx from nx.json
- [ ] 3.6 Write tests for package manager detection
  - [ ] 3.6.1 Test detecting npm from package-lock.json
  - [ ] 3.6.2 Test detecting Yarn from yarn.lock
  - [ ] 3.6.3 Test detecting pnpm from pnpm-lock.yaml
  - [ ] 3.6.4 Test priority when multiple lockfiles exist
- [ ] 3.7 Write tests for clean target mapping
  - [ ] 3.7.1 Test Next.js maps to .next/ and out/
  - [ ] 3.7.2 Test Nuxt maps to .nuxt/, .output/, dist/
  - [ ] 3.7.3 Test Vite maps to dist/ and .vite/
  - [ ] 3.7.4 Test Webpack maps to dist/ and build/
  - [ ] 3.7.5 Test CRA maps to build/
  - [ ] 3.7.6 Test Gatsby maps to .cache/ and public/
  - [ ] 3.7.7 Test Remix maps to .cache/, build/, public/build/
  - [ ] 3.7.8 Test Astro maps to dist/ and .astro/
  - [ ] 3.7.9 Test SvelteKit maps to .svelte-kit/ and build/
  - [ ] 3.7.10 Test NestJS maps to dist/
  - [ ] 3.7.11 Test Electron maps to dist/, out/, release/
  - [ ] 3.7.12 Test Tauri maps to src-tauri/target/
  - [ ] 3.7.13 Test React Native maps to android/build/, ios/build/, .expo/
  - [ ] 3.7.14 Test Expo maps to .expo/ and dist/
  - [ ] 3.7.15 Test Storybook maps to storybook-static/
- [ ] 3.8 Write tests for test framework clean targets
  - [ ] 3.8.1 Test Jest maps to .jest/ and coverage/
  - [ ] 3.8.2 Test Vitest maps to .vitest/ and coverage/
  - [ ] 3.8.3 Test Playwright maps to test-results/ and playwright-report/
  - [ ] 3.8.4 Test Cypress maps to .cypress/, cypress/screenshots/, cypress/videos/
- [ ] 3.9 Write tests for detection result format
  - [ ] 3.9.1 Test result includes detected frameworks list
  - [ ] 3.9.2 Test result includes clean targets list
  - [ ] 3.9.3 Test result includes detection sources
  - [ ] 3.9.4 Test empty result for non-Node.js project

## 4. Framework Detection - Implementation

- [ ] 4.1 Implement config file scanner
  - [ ] 4.1.1 Create framework config patterns mapping
  - [ ] 4.1.2 Implement file existence checking
  - [ ] 4.1.3 Return detected frameworks from config
- [ ] 4.2 Implement package.json parser
  - [ ] 4.2.1 Read and parse package.json
  - [ ] 4.2.2 Extract dependencies and devDependencies
  - [ ] 4.2.3 Match against framework dependency patterns
- [ ] 4.3 Implement TypeScript detector
- [ ] 4.4 Implement test framework detector
- [ ] 4.5 Implement monorepo detector
- [ ] 4.6 Implement package manager detector
- [ ] 4.7 Implement clean targets mapper
  - [ ] 4.7.1 Create framework-to-targets mapping
  - [ ] 4.7.2 Filter targets by existence
  - [ ] 4.7.3 Include common targets (node_modules, caches)
- [ ] 4.8 Integrate all detectors into main detection function

## 5. Clean Operations - Unit Tests

- [ ] 5.1 Write tests for dry-run enforcement
  - [ ] 5.1.1 Test delete operation respects dry-run=true
  - [ ] 5.1.2 Test delete operation executes when dry-run=false
  - [ ] 5.1.3 Test result includes dry-run status
- [ ] 5.2 Write tests for safe path deletion
  - [ ] 5.2.1 Test rejecting root path "/"
  - [ ] 5.2.2 Test rejecting "/home"
  - [ ] 5.2.3 Test rejecting "/Users"
  - [ ] 5.2.4 Test rejecting $HOME
  - [ ] 5.2.5 Test rejecting path traversal outside project
  - [ ] 5.2.6 Test allowing safe relative paths
- [ ] 5.3 Write tests for directory deletion
  - [ ] 5.3.1 Test deleting existing directory
  - [ ] 5.3.2 Test deleting non-existent directory in dry-run
  - [ ] 5.3.3 Test deleting non-existent directory in normal mode (idempotent)
  - [ ] 5.3.4 Test result includes path and status
- [ ] 5.4 Write tests for file deletion
  - [ ] 5.4.1 Test deleting existing file
  - [ ] 5.4.2 Test deleting files matching glob pattern
  - [ ] 5.4.3 Test handling no matching files
- [ ] 5.5 Write tests for delete result reporting
  - [ ] 5.5.1 Test result includes full path
  - [ ] 5.5.2 Test result includes dry-run status
  - [ ] 5.5.3 Test result includes success status
  - [ ] 5.5.4 Test result includes error message on failure
- [ ] 5.6 Write tests for batch delete operations
  - [ ] 5.6.1 Test batch delete all succeed
  - [ ] 5.6.2 Test batch delete partial failure
  - [ ] 5.6.3 Test batch delete respects dry-run
- [ ] 5.7 Write tests for permission handling
  - [ ] 5.7.1 Test permission denied returns error
  - [ ] 5.7.2 Test other operations continue on permission failure
- [ ] 5.8 Write tests for exclusion patterns
  - [ ] 5.8.1 Test excluding single path
  - [ ] 5.8.2 Test excluding glob pattern
- [ ] 5.9 Write tests for target discovery
  - [ ] 5.9.1 Test discovering node_modules
  - [ ] 5.9.2 Test discovering framework-specific outputs
  - [ ] 5.9.3 Test returning empty list when no targets found

## 6. Clean Operations - Implementation

- [ ] 6.1 Implement path validator
  - [ ] 6.1.1 Define protected paths list
  - [ ] 6.1.2 Implement path resolution and traversal check
  - [ ] 6.1.3 Return validation result
- [ ] 6.2 Implement dry-run wrapper
  - [ ] 6.2.1 Create wrapper that checks dry-run flag
  - [ ] 6.2.2 Return would-delete result when dry-run=true
  - [ ] 6.2.3 Execute operation when dry-run=false
- [ ] 6.3 Implement directory deleter
  - [ ] 6.3.1 Use rimraf or similar for cross-platform delete
  - [ ] 6.3.2 Handle non-existent paths gracefully
  - [ ] 6.3.3 Return structured result
- [ ] 6.4 Implement file deleter
  - [ ] 6.4.1 Support single file deletion
  - [ ] 6.4.2 Support glob pattern matching
- [ ] 6.5 Implement batch delete manager
  - [ ] 6.5.1 Process multiple targets
  - [ ] 6.5.2 Handle partial failures
  - [ ] 6.5.3 Aggregate results
- [ ] 6.6 Implement permission error handler
- [ ] 6.7 Implement exclusion pattern filter
- [ ] 6.8 Implement target discovery
  - [ ] 6.8.1 Scan for common directories
  - [ ] 6.8.2 Filter by framework detection results
  - [ ] 6.8.3 Apply exclusion patterns

## 7. CLI Interface - Unit Tests

- [ ] 7.1 Write tests for command parsing
  - [ ] 7.1.1 Test default command (no args)
  - [ ] 7.1.2 Test subcommands (deps, build, cache)
  - [ ] 7.1.3 Test handling invalid command
- [ ] 7.2 Write tests for flag parsing
  - [ ] 7.2.1 Test --dry-run and -d
  - [ ] 7.2.2 Test --force and -f
  - [ ] 7.2.3 Test --recursive and -r
  - [ ] 7.2.4 Test --depth with value
  - [ ] 7.2.5 Test --verbose and -v
  - [ ] 7.2.6 Test --quiet and -q
  - [ ] 7.2.7 Test --help and -h
  - [ ] 7.2.8 Test --version
- [ ] 7.3 Write tests for flag interactions
  - [ ] 7.3.1 Test --force with --dry-run (dry-run wins)
  - [ ] 7.3.2 Test --verbose with --quiet (quiet wins)
- [ ] 7.4 Write tests for exit codes
  - [ ] 7.4.1 Test exit code 0 on success
  - [ ] 7.4.2 Test exit code 1 on error
  - [ ] 7.4.3 Test exit code 0 when no targets found

## 8. CLI Interface - Implementation

- [ ] 8.1 Set up command framework (Commander or similar)
- [ ] 8.2 Implement command handlers
  - [ ] 8.2.1 Default command handler
  - [ ] 8.2.2 deps subcommand handler
  - [ ] 8.2.3 build subcommand handler
  - ] 8.2.4 cache subcommand handler
- [ ] 8.3 Implement flag handling
- [ ] 8.4 Implement output formatting
  - [ ] 8.4.1 Create dry-run banner
  - [ ] 8.4.2 Format target list with sizes
  - [ ] 8.4.3 Format success summary
  - [ ] 8.4.4 Format error messages
- [ ] 8.5 Implement confirmation prompt
- [ ] 8.6 Implement help text
- [ ] 8.7 Implement version output

## 9. E2E Tests

- [ ] 9.1 Create E2E test infrastructure
  - [ ] 9.1.1 CLI test runner that spawns actual process
  - [ ] 9.1.2 Test fixture projects for each framework
  - [ ] 9.1.3 Test fixture for monorepo
  - [ ] 9.1.4 Test fixture for plain Node.js project
- [ ] 9.2 Write E2E test for basic clean
  - [ ] 9.2.1 Test nclean without arguments
  - [ ] 9.2.2 Verify node_modules is deleted
  - [ ] 9.2.3 Verify framework outputs are deleted
- [ ] 9.3 Write E2E test for dry-run
  - [ ] 9.3.1 Test nclean --dry-run
  - [ ] 9.3.2 Verify nothing is deleted
  - [ ] 9.3.3 Verify output shows what would be deleted
- [ ] 9.4 Write E2E test for force mode
  - [ ] 9.4.1 Test nclean --force
  - [ ] 9.4.2 Verify deletion without confirmation
- [ ] 9.5 Write E2E test for recursive mode
  - [ ] 9.5.1 Test nclean --recursive on monorepo
  - [ ] 9.5.2 Verify all subprojects are cleaned
- [ ] 9.6 Write E2E test for specific subcommands
  - [ ] 9.6.1 Test nclean deps
  - [ ] 9.6.2 Test nclean build
  - [ ] 9.6.3 Test nclean cache
- [ ] 9.7 Write E2E test for exclusion patterns
  - [ ] 9.7.1 Test nclean --exclude
  - [ ] 9.7.2 Verify excluded paths are not deleted
- [ ] 9.8 Write E2E test for error cases
  - [ ] 9.8.1 Test with non-Node.js directory
  - [ ] 9.8.2 Test with permission denied
  - [ ] 9.8.3 Test with invalid flag combinations
- [ ] 9.9 Write E2E tests for each major framework
  - [ ] 9.9.1 Next.js project E2E
  - [ ] 9.9.2 Vite project E2E
  - [ ] 9.9.3 Nuxt project E2E
  - [ ] 9.9.4 CRA project E2E
  - [ ] 9.9.5 Remix project E2E
  - [ ] 9.9.6 Astro project E2E
- [ ] 9.10 Write E2E test for monorepo scenarios
  - [ ] 9.10.1 pnpm workspace E2E
  - [ ] 9.10.2 Turborepo E2E
  - [ ] 9.10.3 Nx workspace E2E

## 10. Integration and Polish

- [ ] 10.1 Create CLI entry point (bin/nclean)
- [ ] 10.2 Configure Node.js shebang and executable permission
- [ ] 10.3 Package configuration for npm publishing
  - [ ] 10.3.1 Set up package.json bin field
  - [ ] 10.3.2 Configure files to include
  - [ ] 10.3.3 Add appropriate keywords
- [ ] 10.4 Create README with usage examples
- [ ] 10.5 Run full test suite and ensure all pass
- [ ] 10.6 Manual testing of CLI output formatting
