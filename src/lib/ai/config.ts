import "server-only";

export type Provider = "gemini" | "mock";

type Resolved = { provider: Provider } | { provider: null; reason: string };

// Switch providers with AI_PROVIDER ("off" turns AI off). Anything that isn't
// fully set up counts as off, so a missing setting never exposes AI.
export function resolveProvider(): Resolved {
  const provider = process.env.AI_PROVIDER ?? "gemini";

  switch (provider) {
    case "off":
      return { provider: null, reason: "AI is turned off (AI_PROVIDER=off)." };
    case "gemini":
      // Gemini's free tier may use prompts to improve Google's products.
      // Refuse to run it in production unless explicitly allowed (paid key).
      if (
        process.env.NODE_ENV === "production" &&
        process.env.AI_ALLOW_GEMINI_IN_PRODUCTION !== "true"
      ) {
        return {
          provider: null,
          reason:
            "Gemini is disabled in production. Switch AI_PROVIDER, or set AI_ALLOW_GEMINI_IN_PRODUCTION=true with a paid key.",
        };
      }
      if (!process.env.GEMINI_API_KEY) {
        return { provider: null, reason: "GEMINI_API_KEY is not set." };
      }
      return { provider };
    case "mock":
      // Test-only. Refused unless the end-to-end flag is set, so it can't
      // produce placeholder content for real users by accident.
      if (process.env.CERTNEST_E2E !== "true") {
        return { provider: null, reason: "The mock provider only runs with CERTNEST_E2E=true." };
      }
      return { provider };
    default:
      return { provider: null, reason: `Unknown AI_PROVIDER "${provider}".` };
  }
}

/** Whether to show AI features and accept AI requests. Call at request time. */
export function isAiEnabled() {
  return resolveProvider().provider !== null;
}

export const AI_UNAVAILABLE = "AI isn't available right now.";
