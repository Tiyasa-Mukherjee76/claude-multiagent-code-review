export function buildOrchestratorPrompt(
  owner: string,
  repo: string,
  prNumber: number
): string {
  return `
Review GitHub Pull Request #${prNumber}
Repository: ${owner}/${repo}

Instructions:

1. Retrieve pull request details.
2. Analyze changed files.
3. Invoke:
   - code-quality-analyzer
   - test-coverage-analyzer
   - refactoring-suggester
4. Aggregate results into a ReviewReport structure.
5. Produce recommendations and summary metrics.
`;
}
