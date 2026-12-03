import { NextResponse } from "next/server";
import { generateWithGPT } from "@/features/blog-builder/lib/ai";
import { getLastAiProvider } from "@/lib/openrouter";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const secret = process.env.AI_HEALTH_SECRET;
  if (!secret || request.headers.get("x-ai-health-secret") !== secret) {
    return new NextResponse(null, { status: 404 });
  }

  const started = Date.now();
  try {
    const text = await generateWithGPT(
      "You are a health check.",
      "Reply with the single word ok",
      { maxRetries: 1 }
    );
    return NextResponse.json(
      { ok: true, provider: getLastAiProvider(), ms: Date.now() - started, sample: text.slice(0, 40) },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : String(err), ms: Date.now() - started },
      { status: 502, headers: { "Cache-Control": "no-store" } }
    );
  }
}
