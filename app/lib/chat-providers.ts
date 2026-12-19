import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { generateText } from 'ai';

const GEMINI_MODEL = process.env.GEMINI_MODEL?.trim() || 'gemini-flash-latest';

export type ChatTurn = { role: 'user' | 'assistant'; content: string };
export type Provider = { name: 'gemini' | 'groq'; generate: (system: string, messages: ChatTurn[]) => Promise<string> };

export function geminiKey(): string | undefined {
  return process.env.GEMINI_API_KEY?.trim() || process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim() || undefined;
}

export function configuredProviders(): Provider[] {
  const providers: Provider[] = [];
  const geminiKeyValue = geminiKey();
  if (geminiKeyValue) providers.push({
    name: 'gemini',
    async generate(system, messages) {
      const result = await generateText({
        model: createGoogleGenerativeAI({ apiKey: geminiKeyValue })(GEMINI_MODEL),
        system, messages, temperature: 0.3, maxOutputTokens: 700,
        maxRetries: 0, abortSignal: AbortSignal.timeout(10000),
      });
      if (result.finishReason === 'length') throw new Error('Truncated response');
      return result.text;
    },
  });
  const groqKey = process.env.GROQ_API_KEY?.trim();
  if (groqKey) providers.push({
    name: 'groq',
    async generate(system, messages) {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${groqKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: process.env.GROQ_MODEL?.trim() || 'openai/gpt-oss-20b',
          messages: [{ role: 'system', content: system }, ...messages],
          temperature: 0.3, max_completion_tokens: 1200,
        }),
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status} from Groq`);
      const data = await response.json();
      if (data.choices?.[0]?.finish_reason === 'length') throw new Error('Truncated response');
      return typeof data.choices?.[0]?.message?.content === 'string' ? data.choices[0].message.content : '';
    },
  });
  return providers;
}

// Why a reply fell back to the offline excerpts. The bare `catch {}` that was
// here hid every cause behind one line, so a revoked key, a retired model and
// a missing env var all looked the same in the logs. The reason is logged and
// never sent to the browser: an upstream error can quote the request.
function describeFailure(error: unknown): string {
  if (!(error instanceof Error)) return String(error);
  const status = (error as { statusCode?: unknown }).statusCode;
  const name = error.name === 'Error' ? '' : `${error.name}: `;
  return `${name}${typeof status === 'number' ? `HTTP ${status} ` : ''}${error.message}`.slice(0, 300);
}

export async function generateWithFallback(system: string, messages: ChatTurn[], providers = configuredProviders()) {
  if (!providers.length) {
    console.warn('Chat: no provider configured. Set GEMINI_API_KEY (or GROQ_API_KEY) in the deployment environment.');
    return null;
  }
  for (const provider of providers) {
    try {
      const message = (await provider.generate(system, messages)).trim();
      if (message) return { message, provider: provider.name };
      console.warn(`Chat ${provider.name}: empty response; trying fallback.`);
    } catch (error) {
      console.warn(`Chat ${provider.name} (${provider.name === 'gemini' ? GEMINI_MODEL : 'groq'}): ${describeFailure(error)}; trying fallback.`);
    }
  }
  return null;
}
