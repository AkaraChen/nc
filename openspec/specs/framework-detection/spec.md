## Purpose
Automatically detect Node.js frameworks, test frameworks, package managers, and monorepo configurations to determine appropriate clean targets.

## Requirements

### Requirement: Framework Detection by Config File
The system SHALL detect frameworks based on their configuration files.

#### Scenario: Detect Next.js from config
- **WHEN** next.config.js, next.config.mjs, or next.config.ts exists in project root
- **THEN** the framework SHALL be detected as "next"
- **AND** the detection source SHALL be "config-file"

#### Scenario: Detect Nuxt from config
- **WHEN** nuxt.config.js or nuxt.config.ts exists in project root
- **THEN** the framework SHALL be detected as "nuxt"

#### Scenario: Detect Vite from config
- **WHEN** vite.config.js, vite.config.ts, or vite.config.mjs exists
- **THEN** the framework SHALL be detected as "vite"

#### Scenario: Detect Webpack from config
- **WHEN** webpack.config.js or webpack.config.ts exists
- **THEN** the framework SHALL be detected as "webpack"

#### Scenario: Multiple framework configs
- **WHEN** multiple framework config files exist
- **THEN** all matching frameworks SHALL be detected

### Requirement: Framework Detection by Dependencies
The system SHALL detect frameworks based on package.json dependencies.

#### Scenario: Detect Next.js from dependencies
- **WHEN** package.json contains "next" in dependencies or devDependencies
- **THEN** the framework SHALL be detected as "next"
- **AND** the detection source SHALL be "dependencies"

#### Scenario: Detect React Native from dependencies
- **WHEN** package.json contains "react-native" in dependencies or devDependencies
- **THEN** the framework SHALL be detected as "react-native"

#### Scenario: Detect Gatsby from dependencies
- **WHEN** package.json contains "gatsby" in dependencies or devDependencies
- **THEN** the framework SHALL be detected as "gatsby"

#### Scenario: Detect Create React App from dependencies
- **WHEN** package.json contains "react-scripts" in dependencies or devDependencies
- **THEN** the framework SHALL be detected as "cra"

### Requirement: TypeScript Detection
The system SHALL detect TypeScript projects.

#### Scenario: Detect TypeScript from config
- **WHEN** tsconfig.json exists in project root
- **THEN** the project SHALL be detected as TypeScript

#### Scenario: No TypeScript config
- **WHEN** tsconfig.json does not exist
- **THEN** TypeScript SHALL NOT be in the detected list

### Requirement: Test Framework Detection
The system SHALL detect testing frameworks.

#### Scenario: Detect Jest from config
- **WHEN** jest.config.js, jest.config.ts, or jest.config.mjs exists
- **THEN** the test framework SHALL be detected as "jest"

#### Scenario: Detect Vitest from config
- **WHEN** vitest.config.js, vitest.config.ts, or vitest.config.mjs exists
- **THEN** the test framework SHALL be detected as "vitest"

#### Scenario: Detect Playwright from config
- **WHEN** playwright.config.js or playwright.config.ts exists
- **THEN** the test framework SHALL be detected as "playwright"

#### Scenario: Detect Cypress from config
- **WHEN** cypress.config.js, cypress.config.ts, or cypress.config.mjs exists
- **THEN** the test framework SHALL be detected as "cypress"

### Requirement: Monorepo Detection
The system SHALL detect monorepo configurations.

#### Scenario: Detect pnpm workspace
- **WHEN** pnpm-workspace.yaml exists in project root
- **THEN** the project SHALL be detected as a pnpm workspace
- **AND** "pnpm-workspace" SHALL be included in special project types

#### Scenario: Detect Lerna monorepo
- **WHEN** lerna.json exists in project root
- **THEN** the project SHALL be detected as a Lerna monorepo

#### Scenario: Detect npm workspace
- **WHEN** package.json contains a "workspaces" field
- **THEN** the project SHALL be detected as an npm workspace

#### Scenario: Detect Turborepo
- **WHEN** turbo.json exists in project root
- **THEN** the project SHALL be detected as a Turborepo
- **AND** "turborepo" SHALL be included in special project types

#### Scenario: Detect Nx
- **WHEN** nx.json exists in project root
- **THEN** the project SHALL be detected as an Nx workspace

### Requirement: Package Manager Detection
The system SHALL detect the package manager being used.

#### Scenario: Detect npm from lockfile
- **WHEN** package-lock.json exists
- **AND** yarn.lock and pnpm-lock.yaml do not exist
- **THEN** the package manager SHALL be detected as "npm"

#### Scenario: Detect Yarn from lockfile
- **WHEN** yarn.lock exists
- **AND** pnpm-lock.yaml does not exist
- **THEN** the package manager SHALL be detected as "yarn"

#### Scenario: Detect pnpm from lockfile
- **WHEN** pnpm-lock.yaml exists
- **THEN** the package manager SHALL be detected as "pnpm"

#### Scenario: Priority when multiple lockfiles exist
- **WHEN** multiple lockfiles exist
- **THEN** priority SHALL be: pnpm > yarn > npm

### Requirement: Framework Clean Targets Mapping
Each detected framework SHALL map to specific directories to clean.

#### Scenario: Next.js clean targets
- **WHEN** Next.js is detected
- **THEN** the clean targets SHALL include: .next/, out/

#### Scenario: Nuxt clean targets
- **WHEN** Nuxt is detected
- **THEN** the clean targets SHALL include: .nuxt/, .output/, dist/

#### Scenario: Vite clean targets
- **WHEN** Vite is detected
- **THEN** the clean targets SHALL include: dist/, .vite/

#### Scenario: Webpack clean targets
- **WHEN** Webpack is detected
- **THEN** the clean targets SHALL include: dist/, build/

#### Scenario: CRA clean targets
- **WHEN** Create React App is detected
- **THEN** the clean targets SHALL include: build/

#### Scenario: Gatsby clean targets
- **WHEN** Gatsby is detected
- **THEN** the clean targets SHALL include: .cache/, public/

#### Scenario: Remix clean targets
- **WHEN** Remix is detected (remix.config.* or @remix-run/* dependency)
- **THEN** the clean targets SHALL include: .cache/, build/, public/build/

#### Scenario: Astro clean targets
- **WHEN** Astro is detected
- **THEN** the clean targets SHALL include: dist/, .astro/

#### Scenario: SvelteKit clean targets
- **WHEN** SvelteKit is detected (svelte.config.* with @sveltejs/kit dependency)
- **THEN** the clean targets SHALL include: .svelte-kit/, build/

#### Scenario: NestJS clean targets
- **WHEN** NestJS is detected (@nestjs/core dependency)
- **THEN** the clean targets SHALL include: dist/

#### Scenario: Electron clean targets
- **WHEN** Electron is detected
- **THEN** the clean targets SHALL include: dist/, out/, release/

#### Scenario: Tauri clean targets
- **WHEN** Tauri is detected (tauri.conf.*)
- **THEN** the clean targets SHALL include: src-tauri/target/

#### Scenario: React Native clean targets
- **WHEN** React Native is detected
- **THEN** the clean targets SHALL include: android/build/, ios/build/, .expo/

#### Scenario: Expo clean targets
- **WHEN** Expo is detected (expo dependency or app.json/app.config.*)
- **THEN** the clean targets SHALL include: .expo/, dist/

#### Scenario: Storybook clean targets
- **WHEN** Storybook is detected (.storybook/ directory or @storybook/* dependency)
- **THEN** the clean targets SHALL include: storybook-static/

### Requirement: Test Framework Clean Targets
Test frameworks SHALL map to specific directories to clean.

#### Scenario: Jest clean targets
- **WHEN** Jest is detected
- **THEN** the clean targets SHALL include: .jest/, coverage/

#### Scenario: Vitest clean targets
- **WHEN** Vitest is detected
- **THEN** the clean targets SHALL include: .vitest/, coverage/

#### Scenario: Playwright clean targets
- **WHEN** Playwright is detected
- **THEN** the clean targets SHALL include: test-results/, playwright-report/

#### Scenario: Cypress clean targets
- **WHEN** Cypress is detected
- **THEN** the clean targets SHALL include: .cypress/, cypress/screenshots/, cypress/videos/

### Requirement: Common Clean Targets
The system SHALL always include common cleanable targets.

#### Scenario: Always include node_modules
- **THEN** node_modules/ SHALL always be a clean target

#### Scenario: Always include common caches
- **THEN** the following SHALL always be included if they exist:
  - .cache/
  - .eslintcache
  - .prettiercache
  - tsconfig.tsbuildinfo
  - *.log files
  - .turbo/ (if Turborepo)
  - .nx/ (if Nx)
  - coverage/ (if any test framework detected)

### Requirement: Detection Result Format
The system SHALL return detection results in a structured format.

#### Scenario: Result includes detected frameworks
- **WHEN** detection completes
- **THEN** the result SHALL include a list of detected frameworks

#### Scenario: Result includes clean targets
- **WHEN** detection completes
- **THEN** the result SHALL include a list of cleanable directory paths

#### Scenario: Result includes detection sources
- **WHEN** a framework is detected
- **THEN** the result SHALL indicate how it was detected (config-file or dependencies)

#### Scenario: Empty result for non-Node.js project
- **WHEN** no package.json exists in the project
- **THEN** the result SHALL indicate it's not a Node.js project
- **AND** the frameworks list SHALL be empty
- **AND** only generic targets SHALL be returned
