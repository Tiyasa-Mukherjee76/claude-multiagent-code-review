export const CODE_QUALITY_ANALYZER_PROMPT = `
Analyze the provided pull request for:

- Security vulnerabilities
- Performance issues
- Maintainability concerns
- Code smells
- JavaScript best practices

Use the javascript-best-practices Claude Skill when reviewing JavaScript code.

Return findings that match the CodeQualityResult schema.
`;
