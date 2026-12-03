import { NextResponse } from "next/server";
import { incrementOfferBannerDisplay } from "@/lib/offer-banner-store";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let id = "";
  try {
    const body = (await request.json()) as { id?: unknown };
    if (typeof body.id === "string") id = body.id;
  } catch {
    id = "";
  }
  if (id) await incrementOfferBannerDisplay(id);
  return NextResponse.json({ ok: true });
}
