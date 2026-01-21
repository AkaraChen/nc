## Purpose
Core deletion operations with safety validation, dry-run enforcement, and batch processing capabilities.

## Requirements

### Requirement: Dry Run Enforcement
All delete operations SHALL support and respect dry-run mode.

#### Scenario: Delete respects dry-run
- **WHEN** dry-run mode is enabled
- **AND** a delete operation is requested
- **THEN** the operation SHALL NOT delete any files or directories
- **AND** the operation SHALL return what would have been deleted

#### Scenario: Delete bypasses dry-run when disabled
- **WHEN** dry-run mode is disabled
- **AND** a delete operation is requested
- **THEN** the operation SHALL delete the files or directories

### Requirement: Safe Path Deletion
The system SHALL only delete paths that are safe (not system-critical).

#### Scenario: Reject protected path
- **WHEN** a delete operation targets a protected path (/, /home, /Users, $HOME)
- **THEN** the operation SHALL be rejected
- **AND** an error SHALL be returned
- **AND** nothing SHALL be deleted

#### Scenario: Reject path traversal outside project
- **WHEN** a target path contains ".." and resolves outside the project root
- **THEN** the operation SHALL be rejected
- **AND** an error SHALL be returned

#### Scenario: Allow safe relative path
- **WHEN** a target path is within the project root
- **AND** does not traverse outside
- **THEN** the operation SHALL proceed

### Requirement: Directory Deletion
The system SHALL delete directories and all their contents.

#### Scenario: Delete existing directory
- **WHEN** a directory exists at the target path
- **AND** dry-run is false
- **THEN** the directory and all contents SHALL be deleted
- **AND** success SHALL be returned

#### Scenario: Delete non-existent directory in dry-run
- **WHEN** a directory does not exist
- **AND** dry-run is true
- **THEN** the operation SHALL report the directory as "would be deleted"
- **AND** no error SHALL be returned

#### Scenario: Delete non-existent directory in normal mode
- **WHEN** a directory does not exist
- **AND** dry-run is false
- **THEN** the operation SHALL succeed (idempotent)
- **AND** no error SHALL be returned

### Requirement: File Deletion
The system SHALL delete individual files.

#### Scenario: Delete existing file
- **WHEN** a file exists at the target path
- **AND** dry-run is false
- **THEN** the file SHALL be deleted
- **AND** success SHALL be returned

#### Scenario: Delete glob pattern files
- **WHEN** a glob pattern is provided (e.g., "*.log")
- **AND** matching files exist
- **AND** dry-run is false
- **THEN** all matching files SHALL be deleted
- **AND** the count of deleted files SHALL be returned

### Requirement: Delete Result Reporting
Every delete operation SHALL report what was deleted or would be deleted.

#### Scenario: Result includes path
- **WHEN** a delete operation completes
- **THEN** the result SHALL include the full path of the target

#### Scenario: Result includes dry-run status
- **WHEN** a delete operation completes
- **THEN** the result SHALL indicate whether it was a dry-run

#### Scenario: Result includes success status
- **WHEN** a delete operation completes
- **THEN** the result SHALL indicate success or failure

#### Scenario: Result includes error message on failure
- **WHEN** a delete operation fails
- **THEN** the result SHALL include an error message describing the failure

### Requirement: Batch Delete Operations
The system SHALL support deleting multiple targets in a single operation.

#### Scenario: Batch delete all succeed
- **WHEN** multiple targets are provided
- **AND** all targets exist
- **AND** dry-run is false
- **THEN** all targets SHALL be deleted
- **AND** success SHALL be returned for each

#### Scenario: Batch delete partial failure
- **WHEN** multiple targets are provided
- **AND** one target fails to delete
- **THEN** other targets SHALL still be processed
- **AND** the result SHALL include which targets succeeded and which failed

#### Scenario: Batch delete respects dry-run
- **WHEN** multiple targets are provided
- **AND** dry-run is true
- **THEN** no files SHALL be deleted
- **AND** all targets SHALL be reported as "would be deleted"

### Requirement: Permission Handling
The system SHALL handle permission errors gracefully.

#### Scenario: Permission denied error
- **WHEN** a target cannot be deleted due to insufficient permissions
- **THEN** the operation SHALL fail
- **AND** the result SHALL include a permission error message
- **AND** other operations SHALL continue (if batch)

### Requirement: Exclusion Patterns
The system SHALL support excluding specific paths from deletion.

#### Scenario: Exclude single path
- **WHEN** a path matches an exclusion pattern
- **THEN** the path SHALL NOT be deleted
- **AND** the result SHALL indicate it was skipped

#### Scenario: Exclude glob pattern
- **WHEN** paths match a glob exclusion pattern (e.g., "packages/core/node_modules")
- **THEN** all matching paths SHALL NOT be deleted

### Requirement: Target Discovery
The system SHALL discover cleanable targets based on project structure.

#### Scenario: Discover node_modules
- **WHEN** a node_modules directory exists in the project
- **THEN** it SHALL be included in the list of cleanable targets

#### Scenario: Discover framework-specific outputs
- **WHEN** a framework is detected (e.g., Next.js)
- **AND** the framework's output directory exists (e.g., .next/)
- **THEN** it SHALL be included in the list of cleanable targets

#### Scenario: No targets found
- **WHEN** no cleanable targets exist in the project
- **THEN** an empty list SHALL be returned
- **AND** this SHALL NOT be considered an error
