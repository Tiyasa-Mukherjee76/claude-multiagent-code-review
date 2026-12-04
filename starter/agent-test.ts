import { query } from '@anthropic-ai/claude-agent-sdk';

async function main() {
  const stream = query({
    prompt: 'Tell me what agents are available',
    options: {
      agents: {
        tester: {
          description: 'Test agent',
          prompt: 'You are a test agent',
          model: 'inherit',
          tools: ['Read']
        }
      }
    }
  });

  for await (const message of stream) {
    console.log(JSON.stringify(message, null, 2));
  }
}

main().catch(console.error);
