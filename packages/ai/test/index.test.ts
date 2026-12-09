import { describe, expect, it } from "vitest";
import { AI_TASK_TYPES, readAiGatewayConfig } from "../src/index";

const complete = {
  LITELLM_BASE_URL: "https://llm.internal/v1",
  LITELLM_API_KEY: "sk-test",
  AI_DEFAULT_MODEL: "claude-sonnet-5-5",
  AI_CHEAP_MODEL: "claude-haiku-5-5",
};

describe("AI_TASK_TYPES", () => {
  it("is a non-empty, duplicate-free list", () => {
    expect(AI_TASK_TYPES.length).toBeGreaterThan(0);
    expect(new Set(AI_TASK_TYPES).size).toBe(AI_TASK_TYPES.length);
  });
});

describe("readAiGatewayConfig", () => {
  it("returns the gateway config when every variable is set", () => {
    expect(readAiGatewayConfig(complete)).toEqual({
      baseUrl: "https://llm.internal/v1",
      apiKey: "sk-test",
      defaultModel: "claude-sonnet-5-5",
      cheapModel: "claude-haiku-5-5",
    });
  });

  it.each(Object.keys(complete))("rejects a missing %s", (key) => {
    const partial: Record<string, string | undefined> = { ...complete };
    delete partial[key];
    expect(() => readAiGatewayConfig(partial)).toThrow(/not configured/);
  });

  it("rejects an empty-string variable", () => {
    expect(() => readAiGatewayConfig({ ...complete, LITELLM_API_KEY: "" })).toThrow(
      /not configured/,
    );
  });
});
