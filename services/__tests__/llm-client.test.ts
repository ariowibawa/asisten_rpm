import { LLMClient, isLLMConfigured } from '@/services/llm-client';

describe('LLMClient with OpenRouter', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...originalEnv };
    // Clear relevant env vars
    delete process.env.LLM_PROVIDER;
    delete process.env.OPENROUTER_API_KEY;
    delete process.env.GEMINI_API_KEY;
    delete process.env.LLM_API_KEY;
    delete process.env.LLM_MODEL;
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  describe('isLLMConfigured', () => {
    it('returns false when no API key is set', () => {
      process.env.LLM_PROVIDER = 'openrouter';
      expect(isLLMConfigured()).toBe(false);
    });

    it('returns true when OPENROUTER_API_KEY is configured for openrouter provider', () => {
      process.env.LLM_PROVIDER = 'openrouter';
      process.env.OPENROUTER_API_KEY = 'sk-or-v1-test-key';
      expect(isLLMConfigured()).toBe(true);
    });

    it('returns true when LLM_API_KEY is provided as fallback for openrouter', () => {
      process.env.LLM_PROVIDER = 'openrouter';
      process.env.LLM_API_KEY = 'sk-or-fallback-key';
      expect(isLLMConfigured()).toBe(true);
    });

    it('auto-resolves to openrouter if OPENROUTER_API_KEY is present without LLM_PROVIDER', () => {
      process.env.OPENROUTER_API_KEY = 'sk-or-v1-test-key';
      expect(isLLMConfigured()).toBe(true);
    });
  });

  describe('generate with OpenRouter', () => {
    it('sends correct request payload and parses response', async () => {
      const mockResponse = {
        id: 'gen-123',
        choices: [
          {
            message: {
              role: 'assistant',
              content: '<div>Konten Dokumen Perencanaan Pembelajaran</div>',
            },
          },
        ],
        usage: {
          prompt_tokens: 150,
          completion_tokens: 300,
          total_tokens: 450,
        },
      };

      const originalFetch = global.fetch;
      const mockFetch = jest.fn().mockResolvedValue({
        ok: true,
        json: async () => mockResponse,
      });
      global.fetch = mockFetch;

      try {
        const client = new LLMClient({
          provider: 'openrouter',
          apiKey: 'test-openrouter-key',
          model: 'nvidia/nemotron-3.5-super-vl:free',
        });

        const result = await client.generate('Buatkan dokumen rencana semester');

        expect(mockFetch).toHaveBeenCalledTimes(1);
        const [url, options] = mockFetch.mock.calls[0];
        expect(url).toBe('https://openrouter.ai/api/v1/chat/completions');
        expect(options.method).toBe('POST');
        expect(options.headers).toMatchObject({
          'Content-Type': 'application/json',
          Authorization: 'Bearer test-openrouter-key',
        });

        const body = JSON.parse(options.body);
        expect(body.model).toBe('nvidia/nemotron-3.5-super-vl:free');
        expect(body.messages[1].content).toBe('Buatkan dokumen rencana semester');

        expect(result.content).toBe('<div>Konten Dokumen Perencanaan Pembelajaran</div>');
        expect(result.usage?.promptTokens).toBe(150);
        expect(result.usage?.completionTokens).toBe(300);
        expect(result.usage?.totalTokens).toBe(450);
      } finally {
        global.fetch = originalFetch;
      }
    });

    it('falls back to reasoning content if message.content is null from reasoning model', async () => {
      const originalFetch = global.fetch;
      const mockResponse = {
        id: 'gen-reasoning-123',
        choices: [
          {
            index: 0,
            message: {
              role: 'assistant',
              content: null,
              reasoning: '<div>Dokumen dari reasoning fallback</div>',
            },
            finish_reason: 'stop',
          },
        ],
        usage: { prompt_tokens: 50, completion_tokens: 100, total_tokens: 150 },
      };

      const mockFetch = jest.fn().mockResolvedValue({
        ok: true,
        json: async () => mockResponse,
      });
      global.fetch = mockFetch;

      try {
        const client = new LLMClient({
          provider: 'openrouter',
          apiKey: 'test-key',
          model: 'nvidia/nemotron-3.5-super-vl:free',
        });

        const result = await client.generate('Test');
        expect(result.content).toBe('<div>Dokumen dari reasoning fallback</div>');
      } finally {
        global.fetch = originalFetch;
      }
    });

    it('throws error if API key is not configured', async () => {
      const client = new LLMClient({
        provider: 'openrouter',
        apiKey: undefined,
      });

      await expect(client.generate('Test prompt')).rejects.toThrow(
        /LLM API key tidak dikonfigurasi/i
      );
    });
  });
});
