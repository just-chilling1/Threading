/** Replace with real partner/affiliate URLs before launch */
export const PARTNER_LINK_PLACEHOLDER = "https://example.com/partner-offer";

export const offers = {
  /** Sidebar / bottom-nav exclusive offer slots */
  exclusiveOffer1: "https://getrobinhod.com/fe-e?affid=digitalavalon",
  exclusiveOffer2: "https://thedigitalavalon.a.explodely.com/?fid=G7BYO9W&aff=digitalavalon",
  exclusiveOffer3: "https://thedigitalavalon.a.explodely.com/?fid=5SRWJGZ&aff=digitalavalon",
  /** Withdraw / account-verified ad under video overlays */
  videoWithdrawUrl: "https://perpetualincome365.convertri.com/7figure-everwebinar-registration#aff=DigitalAvalon&cam=membersarea",
} as const;

export interface ExclusiveOffer {
  title: string;
  href: string;
  subtitle?: string;
}

/** Set true to show partner links in sidebar and mobile More sheet. */
export const exclusiveOffersEnabled = false;

let sidebarOverride: ExclusiveOffer[] | null = null;
let sidebarForceHidden = false;
let videoWithdrawOverride: string | null = null;
let videoWithdrawLabelOverride: string | null = null;
let videoWithdrawEnabled = false;

export const DEFAULT_VIDEO_WITHDRAW_CTA = "Withdraw Now";

export function setSidebarOverride(next: ExclusiveOffer[] | null, enabled: boolean) {
  sidebarForceHidden = !enabled;
  sidebarOverride = next;
}

export function getVideoWithdrawUrl(): string {
  return videoWithdrawOverride ?? offers.videoWithdrawUrl;
}

export function getVideoWithdrawLabel(): string {
  return videoWithdrawLabelOverride ?? DEFAULT_VIDEO_WITHDRAW_CTA;
}

export function isVideoWithdrawEnabled(): boolean {
  return videoWithdrawEnabled;
}

export function setVideoWithdraw(next: {
  href?: string;
  ctaLabel?: string;
  enabled?: boolean;
}) {
  if (typeof next.enabled === "boolean") videoWithdrawEnabled = next.enabled;
  if (next.href?.trim()) videoWithdrawOverride = next.href.trim();
  if (next.ctaLabel?.trim()) videoWithdrawLabelOverride = next.ctaLabel.trim();
}

/** @deprecated Prefer setVideoWithdraw */
export function setVideoWithdrawUrl(url: string) {
  setVideoWithdraw({ href: url });
}

/** @deprecated Prefer setVideoWithdraw */
export function setVideoWithdrawLabel(label: string) {
  setVideoWithdraw({ ctaLabel: label });
}

/** Single source of truth for sidebar + mobile exclusive offers. */
export function getExclusiveOffers(): ExclusiveOffer[] {
  if (sidebarForceHidden) return [];
  if (!exclusiveOffersEnabled) return [];
  if (sidebarOverride) return sidebarOverride.filter((offer) => offer.title.trim() && offer.href.trim());
  return [
    {
      title: "Earn $400/Day Testing New Apps",
      href: offers.exclusiveOffer1,
      subtitle: "Claim Now",
    },
    {
      title: "Get Paid To Copy & Paste",
      href: offers.exclusiveOffer2,
      subtitle: "Claim Now",
    },
    {
      title: "Fast Cash Training",
      href: offers.exclusiveOffer3,
      subtitle: "Claim Now",
    },
  ];
}
