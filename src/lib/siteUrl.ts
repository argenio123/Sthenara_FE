/** The site's origin, without a trailing slash. Set NEXT_PUBLIC_SITE_URL to the live origin at launch. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
