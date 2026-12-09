export const AI_TASK_TYPES = ["chat", "clarify", "embed", "rerank", "agent"] as const;

export type AiTaskType = (typeof AI_TASK_TYPES)[number];

export interface AiGatewayConfig {
  baseUrl: string;
  apiKey: string;
  defaultModel: string;
  cheapModel: string;
}

export function readAiGatewayConfig(env: Record<string, string | undefined>): AiGatewayConfig {
  const baseUrl = env.LITELLM_BASE_URL;
  const apiKey = env.LITELLM_API_KEY;
  const defaultModel = env.AI_DEFAULT_MODEL;
  const cheapModel = env.AI_CHEAP_MODEL;

  if (!baseUrl || !apiKey || !defaultModel || !cheapModel) {
    throw new Error(
      "AI gateway is not configured: LITELLM_BASE_URL, LITELLM_API_KEY, AI_DEFAULT_MODEL and AI_CHEAP_MODEL are required",
    );
  }

  return { baseUrl, apiKey, defaultModel, cheapModel };
}
