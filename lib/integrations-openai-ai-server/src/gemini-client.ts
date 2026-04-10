const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";
const GEMINI_MODEL   = process.env.GEMINI_MODEL   || "gemini-2.0-flash";
const GEMINI_BASE    = "https://generativelanguage.googleapis.com/v1beta/models";

export const isGeminiConfigured = () => !!GEMINI_API_KEY;

export interface GeminiStreamOptions {
  systemPrompt?: string;
  temperature?:  number;
  maxTokens?:    number;
}

/**
 * Streams text from Gemini via SSE.
 * Yields plain text chunks as they arrive.
 */
export async function* streamGeminiText(
  userPrompt: string,
  options: GeminiStreamOptions = {}
): AsyncGenerator<string> {
  if (!GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY غير مُعيَّن في متغيرات البيئة");
  }

  const { systemPrompt, temperature = 0.7, maxTokens = 8192 } = options;

  const url = `${GEMINI_BASE}/${GEMINI_MODEL}:streamGenerateContent?key=${GEMINI_API_KEY}&alt=sse`;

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
