import type { MetadataRoute } from "next";
import { SITE_URL } from "../lib/server-api";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/chat/", "/auth/", "/me$", "/interview", "/feedback", "/design-system", "/account"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
