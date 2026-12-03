/** Local preview only — set DEV_BYPASS_AUTH=true in .env.local */
export function isDevAuthBypassEnabled(): boolean {
  return (
    process.env.NODE_ENV !== "production" &&
    process.env.DEV_BYPASS_AUTH === "true"
  );
}

export const DEV_BYPASS_EMAIL =
  process.env.DEV_BYPASS_EMAIL ?? "dev-local@threading.local";

export const DEV_BYPASS_PASSWORD = process.env.DEV_BYPASS_PASSWORD ?? "";
