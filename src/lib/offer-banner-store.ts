import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { unlink } from "fs/promises";
import path from "path";
import { SIDEBAR_OFFER_BANNERS, TOP_OFFER_BANNERS } from "@/lib/offer-banners";

export const OFFER_BANNER_MIGRATION =
  "Offer banner table is missing. Run supabase/migrations/20261024120000_offer_banners.sql on this Supabase project.";

export type BannerPlacement = "top" | "sidebar";

export interface OfferBannerRecord {
  id: string;
  placement: BannerPlacement;
  src: string;
  storagePath: string | null;
  width: number;
  height: number;
  playMs: number;
  clicks: number;
  displays: number;
  createdAt: string;
}

const BUCKET = "offer-banners";
const MAX_BYTES = 8 * 1024 * 1024;

type DbRow = {
  id: string;
  placement: string;
  src: string;
  storage_path: string | null;
  width: number;
  height: number;
  play_ms: number;
  clicks: number;
  displays: number;
  created_at: string;
};

function adminClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

function missingTable(message: string) {
  return /schema cache|does not exist|relation/i.test(message);
}

function toRecord(row: DbRow): OfferBannerRecord {
  return {
    id: row.id,
    placement: row.placement === "sidebar" ? "sidebar" : "top",
    src: row.src,
    storagePath: row.storage_path,
    width: row.width,
    height: row.height,
    playMs: row.play_ms,
    clicks: Number(row.clicks) || 0,
    displays: Number(row.displays) || 0,
    createdAt: row.created_at,
  };
}

export function readGifSize(bytes: Uint8Array): { width: number; height: number } | null {
  if (bytes.length < 10) return null;
  const header = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3], bytes[4], bytes[5]);
  if (header !== "GIF87a" && header !== "GIF89a") return null;
  const width = bytes[6] | (bytes[7] << 8);
  const height = bytes[8] | (bytes[9] << 8);
  if (width < 1 || height < 1) return null;
  return { width, height };
}

async function seedIfNeeded(supabase: SupabaseClient) {
  const { data: meta, error: metaError } = await supabase
    .from("offer_banner_meta")
    .select("seeded")
    .eq("id", 1)
    .maybeSingle();
  if (metaError) {
    throw new Error(missingTable(metaError.message) ? OFFER_BANNER_MIGRATION : metaError.message);
  }
  if (meta?.seeded) return;

  const rows = [
    ...TOP_OFFER_BANNERS.map((banner) => ({
      placement: "top",
      src: banner.src,
      width: banner.width,
      height: banner.height,
      play_ms: banner.playMs,
      clicks: 0,
    })),
    ...SIDEBAR_OFFER_BANNERS.map((banner) => ({
      placement: "sidebar",
      src: banner.src,
      width: banner.width,
      height: banner.height,
      play_ms: banner.playMs,
      clicks: 0,
    })),
  ];
  const { error: insertError } = await supabase.from("offer_banners").insert(rows);
  if (insertError && !/duplicate|unique/i.test(insertError.message)) {
    throw new Error(missingTable(insertError.message) ? OFFER_BANNER_MIGRATION : insertError.message);
  }
  const { error: markError } = await supabase.from("offer_banner_meta").upsert({ id: 1, seeded: true }, { onConflict: "id" });
  if (markError) throw new Error(missingTable(markError.message) ? OFFER_BANNER_MIGRATION : markError.message);
}

export async function listOfferBanners(): Promise<OfferBannerRecord[]> {
  const supabase = adminClient();
  if (!supabase) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set on this app.");
  await seedIfNeeded(supabase);
  const { data, error } = await supabase
    .from("offer_banners")
    .select("id, placement, src, storage_path, width, height, play_ms, clicks, displays, created_at")
    .order("clicks", { ascending: false })
    .order("created_at", { ascending: true });
  if (error) throw new Error(missingTable(error.message) ? OFFER_BANNER_MIGRATION : error.message);
  return ((data ?? []) as DbRow[]).map(toRecord);
}

export async function uploadOfferBanner(placement: BannerPlacement, bytes: Uint8Array): Promise<OfferBannerRecord> {
  if (bytes.byteLength > MAX_BYTES) throw new Error("GIF must be 8MB or smaller.");
  const size = readGifSize(bytes);
  if (!size) throw new Error("Upload a GIF file.");
  const supabase = adminClient();
  if (!supabase) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set on this app.");
  await seedIfNeeded(supabase);
  const storagePath = `${placement}/${crypto.randomUUID()}.gif`;
  const { error: uploadError } = await supabase.storage.from(BUCKET).upload(storagePath, bytes, {
    contentType: "image/gif",
    upsert: false,
  });
  if (uploadError) throw new Error(uploadError.message);
  const { data: publicUrl } = supabase.storage.from(BUCKET).getPublicUrl(storagePath);
  const { data, error } = await supabase
    .from("offer_banners")
    .insert({
      placement,
      src: publicUrl.publicUrl,
      storage_path: storagePath,
      width: size.width,
      height: size.height,
      play_ms: 6400,
      clicks: 0,
    })
    .select("id, placement, src, storage_path, width, height, play_ms, clicks, displays, created_at")
    .single();
  if (error || !data) {
    await supabase.storage.from(BUCKET).remove([storagePath]);
    throw new Error(error ? (missingTable(error.message) ? OFFER_BANNER_MIGRATION : error.message) : "Could not save the banner.");
  }
  return toRecord(data as DbRow);
}

function seededFilePath(src: string): string | null {
  if (!src.startsWith("/banners/") || src.includes("..") || !/^\/banners\/[A-Za-z0-9._/-]+$/.test(src)) return null;
  const root = path.resolve(process.cwd(), "public", "banners");
  const file = path.resolve(process.cwd(), "public", src.slice(1));
  if (file !== root && !file.startsWith(root + path.sep)) return null;
  return file;
}

export async function deleteOfferBanner(id: string): Promise<void> {
  const supabase = adminClient();
  if (!supabase) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set on this app.");
  const { data, error } = await supabase
    .from("offer_banners")
    .select("id, placement, src, storage_path, width, height, play_ms, clicks, displays, created_at")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(missingTable(error.message) ? OFFER_BANNER_MIGRATION : error.message);
  if (!data) throw new Error("That banner is already gone.");
  const row = toRecord(data as DbRow);
  if (row.storagePath) {
    const { error: removeError } = await supabase.storage.from(BUCKET).remove([row.storagePath]);
    if (removeError) throw new Error(removeError.message);
  } else {
    const file = seededFilePath(row.src);
    if (file) await unlink(file).catch(() => undefined);
  }
  const { error: deleteError } = await supabase.from("offer_banners").delete().eq("id", id);
  if (deleteError) throw new Error(deleteError.message);
}

export async function incrementOfferBannerClick(id: string): Promise<void> {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return;
  const supabase = adminClient();
  if (!supabase) return;
  const { error } = await supabase.rpc("increment_offer_banner_click", { banner_id: id });
  if (!error) return;
  const { data } = await supabase.from("offer_banners").select("clicks").eq("id", id).maybeSingle();
  if (!data) return;
  await supabase.from("offer_banners").update({ clicks: Number(data.clicks) + 1 }).eq("id", id);
}

export async function incrementOfferBannerDisplay(id: string): Promise<void> {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return;
  const supabase = adminClient();
  if (!supabase) return;
  const { error } = await supabase.rpc("increment_offer_banner_display", { banner_id: id });
  if (!error) return;
  const { data } = await supabase.from("offer_banners").select("displays").eq("id", id).maybeSingle();
  if (!data) return;
  await supabase.from("offer_banners").update({ displays: Number(data.displays) + 1 }).eq("id", id);
}
