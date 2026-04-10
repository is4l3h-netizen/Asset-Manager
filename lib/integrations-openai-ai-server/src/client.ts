import OpenAI from "openai";

let _openai: OpenAI | null = null;

if (
  process.env.AI_INTEGRATIONS_OPENAI_BASE_URL &&
  process.env.AI_INTEGRATIONS_OPENAI_API_KEY
) {
  _openai = new OpenAI({
    apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
    baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  });
} else {
  console.warn(
    "[integrations-openai] OpenAI env vars not set — OpenAI client disabled. " +
    "Set AI_INTEGRATIONS_OPENAI_BASE_URL and AI_INTEGRATIONS_OPENAI_API_KEY to enable."
  );
}

export const openai = _openai;
export const isOpenAIConfigured = () => _openai !== null;
