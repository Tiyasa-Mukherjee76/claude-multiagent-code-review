import { query } from '@anthropic-ai/claude-agent-sdk';

async function main() {
  const result = query({
    prompt: 'Return a JSON object with { "hello": "world" }',
    options: {
      outputFormat: {
        type: 'json_schema',
        schema: {
          type: 'object',
          properties: {
            hello: { type: 'string' }
          },
          required: ['hello']
        }
      }
    }
  });

  for await (const message of result) {
    console.log(JSON.stringify(message, null, 2));
  }
}

main().catch(console.error);
