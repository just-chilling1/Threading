import { brand } from "@/config/brand.config";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const DEFAULT_TIMEOUT_MS = 45_000;

export type AiProvider = "openrouter" | "rapidapi";

export let lastAiProvider: AiProvider | null = null;

export function setLastAiProvider(provider: AiProvider): void {
  lastAiProvider = provider;
}

export function getLastAiProvider(): AiProvider | null {
  return lastAiProvider;
}

export function isOpenRouterConfigured(): boolean {
  return Boolean(process.env.OPENROUTER_API_KEY?.trim());
}

export async function openRouterChat(
  messages: { role: string; content: string }[],
  opts?: { temperature?: number; maxTokens?: number; timeoutMs?: number }
): Promise<string> {
  const apiKey = process.env.OPENROUTER_API_KEY?.trim();
  if (!apiKey) throw new Error("OPENROUTER_API_KEY is not configured");

  const model = process.env.OPENROUTER_MODEL?.trim() || "openai/gpt-4o-mini";
  const referer = process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_SITE_URL || "";

  const headers: Record<string, string> = {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
    "X-Title": brand.productName,
  };
  if (referer) headers["HTTP-Referer"] = referer;

  const body: Record<string, unknown> = { model, messages };
  if (typeof opts?.temperature === "number") body.temperature = opts.temperature;
  if (typeof opts?.maxTokens === "number") body.max_tokens = opts.maxTokens;

  const response = await fetch(OPENROUTER_URL, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(opts?.timeoutMs ?? DEFAULT_TIMEOUT_MS),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(
      `OpenRouter request failed: ${response.status}${detail ? ` — ${detail.slice(0, 200)}` : ""}`
    );
  }

  const data = (await response.json()) as {
    choices?: { message?: { content?: string | null } }[];
  };
  const content = data.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim()) {
    throw new Error("OpenRouter returned an empty response");
  }
  return content;
}
