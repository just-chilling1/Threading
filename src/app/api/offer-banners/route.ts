import { NextResponse } from "next/server";
import { listOfferBanners } from "@/lib/offer-banner-store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const placement = new URL(request.url).searchParams.get("placement");
  try {
    const banners = (await listOfferBanners())
      .filter((banner) => (placement === "top" || placement === "sidebar" ? banner.placement === placement : true))
      .map(({ id, placement: spot, src, width, height, playMs }) => ({
        id,
        placement: spot,
        src,
        width,
        height,
        playMs,
      }));
    return NextResponse.json({ banners });
  } catch {
    return NextResponse.json({ error: "Banner list is unavailable." }, { status: 500 });
  }
}
