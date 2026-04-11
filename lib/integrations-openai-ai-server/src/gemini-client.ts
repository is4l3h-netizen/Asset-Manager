const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";
const GEMINI_MODEL   = process.env.GEMINI_MODEL   || "gemini-2.5-flash";
const GEMINI_BASE    = "https://generativelanguage.googleapis.com/v1beta/models";

export const isGeminiConfigured = (apiKey?: string) => !!(apiKey || GEMINI_API_KEY);

export interface GeminiStreamOptions {
  systemPrompt?: string;
  temperature?:  number;
  maxTokens?:    number;
  apiKey?:       string;
  model?:        string;
}

/**
 * Streams text from Gemini via SSE.
 * Yields plain text chunks as they arrive.
 */
export async function* streamGeminiText(
  userPrompt: string,
  options: GeminiStreamOptions = {}
): AsyncGenerator<string> {
  const { systemPrompt, temperature = 0.7, maxTokens = 8192, apiKey, model } = options;
  const resolvedKey = apiKey || GEMINI_API_KEY;
  const resolvedModel = model || GEMINI_MODEL;

  if (!resolvedKey) {
    throw new Error("GEMINI_API_KEY غير مُعيَّن في متغيرات البيئة");
  }

  const url = `${GEMINI_BASE}/${resolvedModel}:streamGenerateContent?key=${resolvedKey}&alt=sse`;

  const body: Record<string, unknown> = {
    contents: [{ role: "user", parts: [{ text: userPrompt }] }],
    generationConfig: { temperature, maxOutputTokens: maxTokens },
  };

  if (systemPrompt) {
    body.system_instruction = { parts: [{ text: systemPrompt }] };
  }

  const res = await fetch(url, {
    method:  "POST",
    headers: { "Content-Type": "application/json" },
    body:    JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API error ${res.status}: ${errText}`);
  }

  if (!res.body) throw new Error("Gemini: لا يوجد response body");

  const reader  = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer    = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data:")) continue;
      const data = trimmed.slice(5).trim();
      if (!data || data === "[DONE]") continue;
      try {
        const parsed = JSON.parse(data);
        const text: string | undefined =
          parsed?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) yield text;
      } catch {
        // ignore malformed JSON lines
      }
    }
  }
}

/**
 * Collects full Gemini output as a single string (non-streaming).
 */
export async function generateGeminiText(
  userPrompt: string,
  options: GeminiStreamOptions = {}
): Promise<string> {
  const chunks: string[] = [];
  for await (const chunk of streamGeminiText(userPrompt, options)) {
    chunks.push(chunk);
  }
  return chunks.join("");
}

/**
 * Returns the effective Gemini API key (provided > env).
 */
export function resolveGeminiApiKey(override?: string): string {
  return override || GEMINI_API_KEY;
}
