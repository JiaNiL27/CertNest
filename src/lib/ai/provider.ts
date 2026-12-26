import "server-only";
import { AI_UNAVAILABLE, resolveProvider, type Provider } from "./config";
import { generateJsonGemini, streamGemini } from "./gemini";
import { generateJsonMock, streamMock } from "./mock";
import { AiError, type GenerateRequest, type JsonRequest, type TextStream } from "./types";

export { AiError } from "./types";

// Adding Claude means one new module, one case in resolveProvider and one in
// each function below.
function chooseProvider(): Provider {
  const resolved = resolveProvider();
  if (!resolved.provider) {
    console.error(`[ai] ${resolved.reason}`);
    throw new AiError("not_configured", AI_UNAVAILABLE);
  }
  return resolved.provider;
}

/** Streams generated text (LinkedIn post drafts). */
export function streamText(req: GenerateRequest): TextStream {
  return chooseProvider() === "gemini" ? streamGemini(req) : streamMock(req);
}

/** Returns the model's JSON answer as text (reads req.file when given). */
export function generateJson(req: JsonRequest): Promise<string> {
  return chooseProvider() === "gemini" ? generateJsonGemini(req) : generateJsonMock(req);
}
