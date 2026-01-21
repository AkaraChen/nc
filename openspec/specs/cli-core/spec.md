## Purpose
Provides command-line interface for the Node.js cleanup tool with support for subcommands, flags, and proper exit codes.

## Requirements

### Requirement: Command Structure
The CLI SHALL provide a command-line interface with subcommands for different clean operations.

#### Scenario: Basic clean command
- **WHEN** user runs `nclean` without arguments
- **THEN** execute default clean (node_modules + detected build outputs)

#### Scenario: Subcommand execution
- **WHEN** user runs `nclean deps`
- **THEN** clean only dependencies
- **WHEN** user runs `nclean build`
- **THEN** clean only build outputs
- **WHEN** user runs `nclean cache`
- **THEN** clean only cache directories

#### Scenario: Invalid command
- **WHEN** user runs `nclean invalid-command`
- **THEN** display error message
- **AND** exit with non-zero status

### Requirement: Dry Run Mode
The CLI SHALL support a mandatory dry-run mode that previews what would be deleted without actually deleting anything.

#### Scenario: Dry run flag
- **WHEN** user runs `nclean --dry-run`
- **THEN** display all targets that would be deleted
- **AND** NOT delete any files
- **AND** prefix output with "DRY RUN MODE"

#### Scenario: Dry run short flag
- **WHEN** user runs `nclean -d`
- **THEN** behave identically to `--dry-run`

#### Scenario: Dry run default behavior
- **WHEN** user runs `nclean` without explicit dry-run flag
- **THEN** still show preview first
- **AND** require confirmation before actual deletion

### Requirement: Force Mode
The CLI SHALL support a force mode to skip confirmation prompts.

#### Scenario: Force flag skips confirmation
- **WHEN** user runs `nclean --force`
- **THEN** delete targets without confirmation
- **AND** NOT run in dry-run mode (force implies execute)

#### Scenario: Force short flag
- **WHEN** user runs `nclean -f`
- **THEN** behave identically to `--force`

#### Scenario: Force with dry-run
- **WHEN** user runs `nclean --force --dry-run`
- **THEN** dry-run takes precedence (preview only)

### Requirement: Recursive Mode
The CLI SHALL support recursive operation for monorepo projects.

#### Scenario: Recursive flag
- **WHEN** user runs `nclean --recursive`
- **THEN** search for Node.js projects in subdirectories
- **AND** clean each detected project

#### Scenario: Recursive with depth limit
- **WHEN** user runs `nclean --recursive --depth 2`
- **THEN** only search 2 levels deep
- **AND** clean projects within that depth

#### Scenario: Recursive short flag
- **WHEN** user runs `nclean -r`
- **THEN** behave identically to `--recursive`

### Requirement: Verbose Output
The CLI SHALL support verbose mode for detailed operation logging.

#### Scenario: Verbose flag
- **WHEN** user runs `nclean --verbose`
- **THEN** display detailed progress for each operation
- **AND** show individual file deletions
- **AND** display timing information

#### Scenario: Verbose short flag
- **WHEN** user runs `nclean -v`
- **THEN** behave identically to `--verbose`

### Requirement: Quiet Mode
The CLI SHALL support quiet mode to minimize output.

#### Scenario: Quiet flag
- **WHEN** user runs `nclean --quiet`
- **THEN** suppress non-error output
- **AND** only show final summary

#### Scenario: Quiet short flag
- **WHEN** user runs `nclean -q`
- **THEN** behave identically to `--quiet`

### Requirement: Help and Version
The CLI SHALL provide help and version information.

#### Scenario: Help flag
- **WHEN** user runs `nclean --help`
- **THEN** display usage information
- **AND** list all available commands
- **AND** list all available flags

#### Scenario: Help short flag
- **WHEN** user runs `nclean -h`
- **THEN** behave identically to `--help`

#### Scenario: Version flag
- **WHEN** user runs `nclean --version`
- **THEN** display current version

### Requirement: Exit Codes
The CLI SHALL use appropriate exit codes for different outcomes.

#### Scenario: Success exit code
- **WHEN** cleanup operation completes successfully
- **THEN** exit with code 0

#### Scenario: Error exit code
- **WHEN** an error occurs during cleanup
- **THEN** exit with code 1

#### Scenario: No targets exit code
- **WHEN** no targets are found to clean
- **THEN** exit with code 0 (success, nothing to do)
