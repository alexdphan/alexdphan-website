import type { MetadataRoute } from "next";

import { siteUrl } from "./metadata";

export const dynamic = "force-static";

// Change a date only when that page's content changes. Search engines stop
// trusting dates that move without a reason.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${siteUrl}/`, lastModified: "2026-12-30" },
    { url: `${siteUrl}/about`, lastModified: "2026-08-23" },
    { url: `${siteUrl}/contact`, lastModified: "2026-08-23" },
    { url: `${siteUrl}/privacy`, lastModified: "2026-12-29" },
  ];
}
