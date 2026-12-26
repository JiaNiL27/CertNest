import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isAiEnabled } from "@/lib/ai/config";
import { AiError, generateJson } from "@/lib/ai/provider";

beforeEach(() => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("AI_PROVIDER", undefined);
  vi.stubEnv("AI_ALLOW_GEMINI_IN_PRODUCTION", undefined);
  vi.stubEnv("GEMINI_API_KEY", "test-key");
  vi.stubEnv("CERTNEST_E2E", undefined);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("isAiEnabled", () => {
  it("is off in production when nothing is configured", () => {
    expect(isAiEnabled()).toBe(false);
  });

  it("is off with AI_PROVIDER=off, even when Gemini would be allowed", () => {
    vi.stubEnv("AI_PROVIDER", "off");
    vi.stubEnv("AI_ALLOW_GEMINI_IN_PRODUCTION", "true");
    expect(isAiEnabled()).toBe(false);
  });

  it("allows Gemini in production only with the paid-key flag and a key", () => {
    vi.stubEnv("AI_ALLOW_GEMINI_IN_PRODUCTION", "true");
    expect(isAiEnabled()).toBe(true);
    vi.stubEnv("GEMINI_API_KEY", "");
    expect(isAiEnabled()).toBe(false);
  });

  it("allows Gemini in development", () => {
    vi.stubEnv("NODE_ENV", "development");
    expect(isAiEnabled()).toBe(true);
  });

  it("is off for unknown providers, and for the mock outside end-to-end tests", () => {
    vi.stubEnv("AI_PROVIDER", "something-else");
    expect(isAiEnabled()).toBe(false);
    vi.stubEnv("AI_PROVIDER", "mock");
    expect(isAiEnabled()).toBe(false);
    vi.stubEnv("CERTNEST_E2E", "true");
    expect(isAiEnabled()).toBe(true);
  });
});

it("the provider refuses requests while AI is off", () => {
  vi.stubEnv("AI_PROVIDER", "off");
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  expect(() => generateJson({ system: "", prompt: "", schema: {}, maxOutputTokens: 1 })).toThrow(AiError);
});
