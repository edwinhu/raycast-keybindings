# E2E Test Fixtures

These fixtures are used for end-to-end testing with Hammerspoon automation.

## Files

### aerospace-test.toml
A valid Aerospace configuration with multiple keybindings for testing search functionality.

## Usage

These fixtures are installed temporarily during E2E test execution:
1. User's real configs are backed up
2. Test fixtures are installed
3. Tests run
4. Original configs are restored

See [../tests/fixtures.ts](../tests/fixtures.ts) for implementation.
