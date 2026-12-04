import { query } from '@anthropic-ai/claude-agent-sdk';

import {
  ReviewReport,
  ReviewReportSchema,
  ReviewReportJSONSchema
} from './types/report-types.js';

import { buildOrchestratorPrompt } from './prompts/orchestrator.prompt.js';

import {
  codeQualityAnalyzer,
  testCoverageAnalyzer,
  refactoringSuggester
} from './agents/index.js';

import { mcpServersConfig } from './config/mcp.config.js';

export interface OrchestratorOptions {}

export class CodeReviewOrchestrator {
  constructor(options: OrchestratorOptions = {}) {
    void options;
  }

  async reviewPullRequest(
    owner: string,
    repo: string,
    prNumber: number
  ): Promise<ReviewReport> {
    const prompt = buildOrchestratorPrompt(
      owner,
      repo,
      prNumber
    );

    const stream = query({
      prompt,
      options: {
        mcpServers: mcpServersConfig,

        agents: {
          'code-quality-analyzer': codeQualityAnalyzer,
          'test-coverage-analyzer': testCoverageAnalyzer,
          'refactoring-suggester': refactoringSuggester
        },

        allowedTools: [
          'Task',
          'Read',
          'Grep',
          'Glob',
          'Skill'
        ],

        outputFormat: {
          type: 'json_schema',
          schema: ReviewReportJSONSchema
        }
      }
    });

    for await (const message of stream) {
      if (
        message.type === 'result' &&
        message.subtype === 'success'
      ) {
        return ReviewReportSchema.parse(
          message.structured_output
        ) as ReviewReport;
      }
    }

    throw new Error(
      'No structured review report returned by Claude Agent SDK'
    );
  }
}
