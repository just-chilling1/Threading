export const OFFER_BANNER_HREF =
  "https://thedigitalavalon.a.explodely.com/?fid=76ZFBM9&aff=digitalavalon&tid=membersarea"

export let offerBannerUrl = OFFER_BANNER_HREF

export function setOfferBannerUrl(url: string) {
  if (url.trim()) offerBannerUrl = url.trim()
}

export function getOfferBannerUrl() {
  return offerBannerUrl.trim() || OFFER_BANNER_HREF
}

export type OfferBannerAsset = {
  id?: string
  src: string
  width: number
  height: number
  /** One play-through; advance slightly before loop. */
  playMs: number
}

const TOP_BANNER_FILES = [
  "option-a-top.gif",
  "option-b-top.gif",
  "option-c-top.gif",
  "sample-top.gif",
] as const

const SIDEBAR_BANNER_FILES = [
  "cashprize-a-side.gif",
  "cashprize-b-side.gif",
  "cashprize-c-side.gif",
  "charge-a-side.gif",
  "charge-b-side.gif",
  "charge-c-side.gif",
  "instant-a-side.gif",
  "instant-b-side.gif",
  "instant-c-side.gif",
  "payout-a-side.gif",
  "payout-b-side.gif",
  "payout-c-side.gif",
  "reels-a-side.gif",
  "reels-b-side.gif",
  "reels-c-side.gif",
  "tests-a-side.gif",
  "tests-b-side.gif",
  "tests-c-side.gif",
] as const

/** Leaderboard-style GIFs for the top of each page. */
export const TOP_OFFER_BANNERS: readonly OfferBannerAsset[] = TOP_BANNER_FILES.map((file) => ({
  src: `/banners/top/${file}`,
  width: 582,
  height: 240,
  playMs: file === "sample-top.gif" ? 6930 : 6400,
}))

/** Square GIFs for the dashboard right rail. */
export const SIDEBAR_OFFER_BANNERS: readonly OfferBannerAsset[] = SIDEBAR_BANNER_FILES.map((file) => ({
  src: `/banners/${file}`,
  width: 336,
  height: 308,
  playMs: 6400,
}))
