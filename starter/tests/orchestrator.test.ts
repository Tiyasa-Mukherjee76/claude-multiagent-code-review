import { describe, it, expect } from 'vitest';

import {
  ReviewReportSchema
} from '../src/types/report-types.js';

import {
  withRetry,
  withTimeout,
  ReviewError,
  ErrorCodes
} from '../src/utils/error-handler.js';

import {
  RateLimiter
} from '../src/utils/rate-limiter.js';

describe('Schema Validation', () => {
  it('accepts a valid review report', () => {
    const report = {
      pullRequest: {
        owner: 'test',
        repo: 'repo',
        number: 1
      },
      fileReviews: [],
      summary: {
        totalFiles: 0,
        overallScore: 100,
        criticalIssues: 0,
        highPriorityTests: 0,
        refactoringOpportunities: 0
      },
      recommendations: [],
      metadata: {
        analyzedAt: new Date().toISOString(),
        duration: 1,
        agentVersions: {
          orchestrator: '1.0.0'
        }
      }
    };

    expect(() =>
      ReviewReportSchema.parse(report)
    ).not.toThrow();
  });

  it('rejects invalid review reports', () => {
    expect(() =>
      ReviewReportSchema.parse({})
    ).toThrow();
  });
});

describe('withRetry', () => {
  it('retries and eventually succeeds', async () => {
    let attempts = 0;

    const result = await withRetry(async () => {
      attempts++;

      if (attempts < 3) {
        throw new Error('temporary failure');
      }

      return 'success';
    }, 3, 1);

    expect(result).toBe('success');
    expect(attempts).toBe(3);
  });

  it('throws after max retries', async () => {
    await expect(
      withRetry(
        async () => {
          throw new Error('always fails');
        },
        2,
        1
      )
    ).rejects.toBeInstanceOf(ReviewError);
  });
});

describe('withTimeout', () => {
  it('returns result before timeout', async () => {
    const result = await withTimeout(
      async () => 'ok',
      1000
    );

    expect(result).toBe('ok');
  });

  it('throws timeout error', async () => {
    await expect(
      withTimeout(
        async () => {
          await new Promise(resolve =>
            setTimeout(resolve, 50)
          );
          return 'late';
        },
        1
      )
    ).rejects.toBeInstanceOf(ReviewError);
  });
});

describe('RateLimiter', () => {
  it('allows requests within limits', () => {
    const limiter = new RateLimiter({
      maxRequestsPerMinute: 10,
      maxTokensPerMinute: 10000,
      maxConcurrent: 2
    });

    expect(
      limiter.canProceed(100)
    ).toBe(true);
  });

  it('tracks active requests', async () => {
    const limiter = new RateLimiter({
      maxConcurrent: 1
    });

    await limiter.acquire(100);

    const status = limiter.getStatus();

    expect(status.activeRequests).toBe(1);

    limiter.release();
  });
});
