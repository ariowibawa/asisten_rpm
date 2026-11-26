import 'server-only';

// ============================================================
// LLM Configuration
// ============================================================

export type LLMProvider = 'openai' | 'anthropic' | 'gemini' | 'openrouter';

function resolveProvider(value = process.env.LLM_PROVIDER): LLMProvider | null {
  if (!value) {
    if (process.env.OPENROUTER_API_KEY) return 'openrouter';
    if (process.env.GEMINI_API_KEY) return 'gemini';
    return 'openai';
  }
  const normalized = value.trim().toLowerCase();
  if (normalized === 'google') return 'gemini';
  if (normalized === 'openrouter' || normalized === 'open-router') return 'openrouter';
  return normalized === 'openai' || normalized === 'anthropic' || normalized === 'gemini' || normalized === 'openrouter'
    ? normalized
    : null;
}

function resolveApiKey(provider: LLMProvider | null): string | undefined {
  if (provider === 'gemini') return process.env.GEMINI_API_KEY || process.env.LLM_API_KEY || undefined;
  if (provider === 'openrouter') return process.env.OPENROUTER_API_KEY || process.env.LLM_API_KEY || undefined;
  return process.env.LLM_API_KEY || undefined;
}

function defaultModelForProvider(provider: LLMProvider | null): string {
  if (provider === 'gemini') return 'gemini-3.8-flash';
  if (provider === 'openrouter') return 'nvidia/nemotron-3.5-super-vl:free';
  if (provider === 'anthropic') return 'claude-3-5-sonnet-20241022';
  return 'gpt-4';
}

export interface LLMConfig {
  provider: LLMProvider;
  apiKey?: string;
  model: string;
  maxTokens?: number;
  temperature?: number;
  timeout?: number;
}

// Default configuration - can be overridden via environment variables
function getDefaultConfig(): LLMConfig {
  const provider = resolveProvider() || 'openai';
  return {
    provider,
    apiKey: resolveApiKey(provider),
    model: process.env.LLM_MODEL || defaultModelForProvider(provider),
    maxTokens: Number(process.env.LLM_MAX_TOKENS) || 8192,
    temperature: 0.7,
    timeout: Number(process.env.LLM_TIMEOUT_MS) || 90000,
  };
}

export function isLLMConfigured(): boolean {
  const provider = resolveProvider();
  if (!provider) return false;
  const apiKey = resolveApiKey(provider);
  const model = process.env.LLM_MODEL || defaultModelForProvider(provider);
  return !!apiKey && !!model;
}

// ============================================================
// Prompt Templates (Bahasa Indonesia Baku Pendidikan)
// ============================================================

const SYSTEM_PROMPT = `Anda adalah asisten AI yang membantu guru SMP di Indonesia menyusun dokumen perencanaan pembelajaran semester berdasarkan Kurikulum Merdeka.

Tulis dalam Bahasa Indonesia Baku Pendidikan yang formal dan profesional.
Gunakan terminologi yang sesuai dengan Kurikulum Merdeka.
Pastikan dokumen mencakup 14 bagian sesuai standar dokumen perencanaan pembelajaran.`;

// ============================================================
// LLM API Client
// ============================================================

export interface LLMResponse {
  content: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

class LLMRequestError extends Error {
  constructor(message: string, readonly retryable: boolean) {
    super(message);
    this.name = 'LLMRequestError';
  }
}

export class LLMClient {
  private config: LLMConfig;

  constructor(config: Partial<LLMConfig> = {}) {
    const defaults = getDefaultConfig();
    const provider = config.provider || defaults.provider;
    this.config = {
      provider,
      apiKey: config.apiKey ?? (config.provider ? resolveApiKey(config.provider) : defaults.apiKey),
      model: config.model || (config.provider ? defaultModelForProvider(config.provider) : defaults.model),
      maxTokens: config.maxTokens ?? defaults.maxTokens,
      temperature: config.temperature ?? defaults.temperature,
      timeout: config.timeout ?? defaults.timeout,
    };
  }

  async generate(prompt: string): Promise<LLMResponse> {
    if (!this.config.apiKey) {
      throw new Error('LLM API key tidak dikonfigurasi. Silakan atur OPENROUTER_API_KEY, GEMINI_API_KEY, atau LLM_API_KEY di lingkungan.');
    }

    const maxRetries = 3;
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        if (this.config.provider === 'openai') {
          return await this.callOpenAI(prompt);
        } else if (this.config.provider === 'anthropic') {
          return await this.callAnthropic(prompt);
        } else if (this.config.provider === 'gemini') {
          return await this.callGemini(prompt);
        } else if (this.config.provider === 'openrouter') {
          return await this.callOpenRouter(prompt);
        } else {
          throw new Error(`Provider LLM tidak didukung: ${this.config.provider}`);
        }
      } catch (error) {
        lastError = error as Error;

        if (error instanceof LLMRequestError && !error.retryable) throw error;
        
        // Don't retry on configuration errors
        if (error instanceof Error && (
          error.message.includes('API key') || 
          error.message.includes('tidak dikonfigurasi') ||
          error.message.includes('tidak didukung')
        )) {
          throw error;
        }

        // Exponential backoff for retries
        if (attempt < maxRetries) {
          const delay = Math.pow(2, attempt) * 1000;
          await this.sleep(delay);
        }
      }
    }

    throw lastError || new Error('Gagal menghasilkan respons dari LLM setelah beberapa percobaan');
  }

  private async callGemini(prompt: string): Promise<LLMResponse> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.config.timeout);

    try {
      const apiVersion = process.env.GEMINI_API_VERSION === 'v1beta' ? 'v1beta' : 'v1';
      const response = await fetch(`https://generativelanguage.googleapis.com/${apiVersion}/interactions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': this.config.apiKey || '',
        },
        body: JSON.stringify({
          model: this.config.model,
          system_instruction: SYSTEM_PROMPT,
          input: prompt,
          generation_config: { max_output_tokens: this.config.maxTokens },
          // The application does not need server-side interaction history.
          store: false,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const message = data.error?.message || `Gemini API error: ${response.status}`;
        throw new LLMRequestError(message, response.status === 429 || response.status >= 500);
      }

      const outputText = Array.isArray(data.steps)
        ? data.steps
            .filter((step: { type?: string }) => step.type === 'model_output')
            .flatMap((step: { content?: Array<{ type?: string; text?: string }> }) => step.content || [])
            .filter((part: { type?: string; text?: string }) => part.type === 'text' && typeof part.text === 'string')
            .map((part: { text: string }) => part.text)
            .join('')
        : '';
      const content = typeof data.output_text === 'string' ? data.output_text : outputText;

      if (data.status !== 'completed' || !content.trim()) {
        const detail = Array.isArray(data.errors) ? data.errors.map((item: { message?: string }) => item.message).filter(Boolean).join('; ') : '';
        throw new LLMRequestError(detail || `Gemini tidak menyelesaikan generasi (status: ${data.status || 'unknown'}).`, false);
      }

      return {
        content,
        usage: {
          promptTokens: data.usage?.total_input_tokens || 0,
          completionTokens: data.usage?.total_output_tokens || 0,
          totalTokens: data.usage?.total_tokens || 0,
        },
      };
    } catch (error) {
      if (error instanceof LLMRequestError) throw error;
      if (error instanceof Error && error.name === 'AbortError') {
        throw new LLMRequestError('Gemini request timed out.', false);
      }
      throw new LLMRequestError(error instanceof Error ? error.message : 'Gemini network request failed.', true);
    } finally {
      clearTimeout(timeoutId);
    }
  }

  private async callOpenAI(prompt: string): Promise<LLMResponse> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.config.timeout);

    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.config.apiKey}`,
        },
        body: JSON.stringify({
          model: this.config.model,
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: prompt },
          ],
          max_tokens: this.config.maxTokens,
          temperature: this.config.temperature,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.error?.message || `OpenAI API error: ${response.status}`);
      }

      const data = await response.json();
      
      return {
        content: data.choices[0]?.message?.content || '',
        usage: {
          promptTokens: data.usage?.prompt_tokens || 0,
          completionTokens: data.usage?.completion_tokens || 0,
          totalTokens: data.usage?.total_tokens || 0,
        },
      };
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  }

  private async callAnthropic(prompt: string): Promise<LLMResponse> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.config.timeout);

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: new Headers({
          'Content-Type': 'application/json',
          'x-api-key': this.config.apiKey || '',
          'anthropic-version': '2023-06-01',
        }),
        body: JSON.stringify({
          model: this.config.model,
          system: SYSTEM_PROMPT,
          messages: [
            { role: 'user', content: prompt },
          ],
          max_tokens: this.config.maxTokens || 4096,
          temperature: this.config.temperature,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.error?.message || `Anthropic API error: ${response.status}`);
      }

      const data = await response.json();
      
      return {
        content: data.content[0]?.text || '',
        usage: {
          promptTokens: data.usage?.input_tokens || 0,
          completionTokens: data.usage?.output_tokens || 0,
          totalTokens: (data.usage?.input_tokens || 0) + (data.usage?.output_tokens || 0),
        },
      };
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  }

  private async callOpenRouter(prompt: string): Promise<LLMResponse> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.config.timeout);

    try {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.config.apiKey}`,
          'HTTP-Referer': process.env.SITE_URL || 'http://localhost:3000',
          'X-Title': 'Assistant RPM',
        },
        body: JSON.stringify({
          model: this.config.model,
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: prompt },
          ],
          max_tokens: this.config.maxTokens,
          temperature: this.config.temperature,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const message = data.error?.message || `OpenRouter API error: ${response.status}`;
        throw new LLMRequestError(message, response.status === 429 || response.status >= 500);
      }

      const choiceMessage = data.choices?.[0]?.message;
      const rawContent = choiceMessage?.content;
      let content = '';
      if (typeof rawContent === 'string') {
        content = rawContent;
      } else if (Array.isArray(rawContent)) {
        content = rawContent
          .map((part: { type?: string; text?: string } | string) =>
            typeof part === 'string' ? part : part?.text || ''
          )
          .join('');
      } else if (!rawContent && typeof choiceMessage?.reasoning === 'string' && choiceMessage.reasoning.trim()) {
        content = choiceMessage.reasoning;
      }

      if (!content.trim()) {
        throw new LLMRequestError('OpenRouter tidak mengembalikan konten.', false);
      }

      return {
        content,
        usage: {
          promptTokens: data.usage?.prompt_tokens || 0,
          completionTokens: data.usage?.completion_tokens || 0,
          totalTokens: data.usage?.total_tokens || 0,
        },
      };
    } catch (error) {
      if (error instanceof LLMRequestError) throw error;
      if (error instanceof Error && error.name === 'AbortError') {
        throw new LLMRequestError('OpenRouter request timed out.', false);
      }
      throw new LLMRequestError(error instanceof Error ? error.message : 'OpenRouter network request failed.', true);
    } finally {
      clearTimeout(timeoutId);
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// ============================================================
