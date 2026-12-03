export const TEST_COVERAGE_ANALYZER_PROMPT = `
Analyze test coverage for the provided changes.

Focus on:

- Missing tests
- Untested functions
- Missing assertions
- Edge cases
- Branch coverage

Return findings that match the TestCoverageResult schema.
`;
