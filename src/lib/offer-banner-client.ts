import type { OfferBannerAsset } from "@/lib/offer-banners"

export type LiveOfferBanner = OfferBannerAsset & {
  id: string
  placement: "top" | "sidebar"
}

export async function loadLiveOfferBanners(placement: "top" | "sidebar"): Promise<LiveOfferBanner[] | null> {
  try {
    const res = await fetch(`/api/offer-banners?placement=${placement}`, { cache: "no-store" })
    if (!res.ok) return null
    const body = (await res.json()) as { banners?: unknown }
    if (!Array.isArray(body.banners)) return null
    const banners: LiveOfferBanner[] = []
    for (const item of body.banners) {
      if (!item || typeof item !== "object") continue
      const row = item as Record<string, unknown>
      if (typeof row.id !== "string" || typeof row.src !== "string") continue
      if (row.placement !== "top" && row.placement !== "sidebar") continue
      const width = Number(row.width)
      const height = Number(row.height)
      const playMs = Number(row.playMs)
      if (!width || !height || !playMs) continue
      banners.push({ id: row.id, placement: row.placement, src: row.src, width, height, playMs })
    }
    return banners
  } catch {
    return null
  }
}

export function recordOfferBannerClick(id: string) {
  const payload = JSON.stringify({ id })
  if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
    const sent = navigator.sendBeacon("/api/offer-banners/click", new Blob([payload], { type: "application/json" }))
    if (sent) return
  }
  void fetch("/api/offer-banners/click", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: payload,
    keepalive: true,
  })
}

export function recordOfferBannerDisplay(id: string) {
  const payload = JSON.stringify({ id })
  if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
    const sent = navigator.sendBeacon("/api/offer-banners/display", new Blob([payload], { type: "application/json" }))
    if (sent) return
  }
  void fetch("/api/offer-banners/display", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: payload,
    keepalive: true,
  })
}
