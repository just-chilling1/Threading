import { NextResponse } from "next/server";
import { controlPlaneAuthError } from "@/lib/control-plane-auth";
import { deleteOfferBanner, listOfferBanners, uploadOfferBanner } from "@/lib/offer-banner-store";

export const dynamic = "force-dynamic";

function failure(err: unknown) {
  const message = err instanceof Error ? err.message : "Could not update banners.";
  const status = /missing|SUPABASE_SERVICE_ROLE_KEY|schema/i.test(message) ? 500 : 400;
  return NextResponse.json({ error: message }, { status });
}

export async function GET(request: Request) {
  const denied = controlPlaneAuthError(request);
  if (denied) return denied;
  try {
    return NextResponse.json({ banners: await listOfferBanners() });
  } catch (err) {
    return failure(err);
  }
}

export async function POST(request: Request) {
  const denied = controlPlaneAuthError(request);
  if (denied) return denied;
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid upload." }, { status: 400 });
  }
  const placement = form.get("placement");
  const file = form.get("file");
  if (placement !== "top" && placement !== "sidebar") {
    return NextResponse.json({ error: "Choose a top or sidebar banner." }, { status: 400 });
  }
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Choose a GIF file." }, { status: 400 });
  }
  try {
    const banner = await uploadOfferBanner(placement, new Uint8Array(await file.arrayBuffer()));
    return NextResponse.json({ banner });
  } catch (err) {
    return failure(err);
  }
}

export async function DELETE(request: Request) {
  const denied = controlPlaneAuthError(request);
  if (denied) return denied;
  const id = new URL(request.url).searchParams.get("id")?.trim() ?? "";
  if (!id) return NextResponse.json({ error: "Missing banner." }, { status: 400 });
  try {
    await deleteOfferBanner(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return failure(err);
  }
}
