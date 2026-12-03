import * as dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

import { CodeReviewOrchestrator } from './orchestrator.js';
import { ReportGenerator } from './utils/report-generator.js';

dotenv.config();

async function main() {
  const [owner, repo, prStr] = process.argv.slice(2);

  if (!owner || !repo || !prStr) {
    console.error(
      'Usage: npm run dev -- <owner> <repo> <pr-number>'
    );
    process.exit(1);
  }

  const prNumber = Number(prStr);

  if (!Number.isInteger(prNumber) || prNumber <= 0) {
    console.error(
      'Pull request number must be a positive integer'
    );
    process.exit(1);
  }

  if (!process.env.ANTHROPIC_MODEL) {
    console.error(
      'Missing required environment variable: ANTHROPIC_MODEL'
    );
    process.exit(1);
  }

  console.log(
    `Starting review for ${owner}/${repo} PR #${prNumber}`
  );

  try {
    const orchestrator = new CodeReviewOrchestrator();

    const report =
      await orchestrator.reviewPullRequest(
        owner,
        repo,
        prNumber
      );

    const generator = new ReportGenerator();

    const reportsDir = path.join(
      process.cwd(),
      'reports'
    );

    fs.mkdirSync(reportsDir, { recursive: true });

    fs.writeFileSync(
      path.join(reportsDir, 'report.json'),
      generator.generateJSONReport(report)
    );

    fs.writeFileSync(
      path.join(reportsDir, 'report.md'),
      generator.generateMarkdownReport(report)
    );

    fs.writeFileSync(
      path.join(reportsDir, 'report.html'),
      generator.generateHTMLReport(report)
    );

    console.log('Reports generated successfully.');
    console.log(`Reports directory: ${reportsDir}`);
  } catch (error) {
    console.error('Review failed:', error);
    process.exit(1);
  }
}

main();
