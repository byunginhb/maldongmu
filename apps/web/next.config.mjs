import { HTML_LIMITED_BOT_UA_RE } from "next/dist/shared/lib/router/utils/html-bots.js";

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Keep Next’s default crawlers and emit complete head metadata for Korean previews and answer engines.
  htmlLimitedBots: new RegExp(HTML_LIMITED_BOT_UA_RE.source + "|kakaotalk-scrap|kakaostory|daumoa|oai-searchbot|chatgpt-user|perplexitybot|claude-searchbot", "i"),
  transpilePackages: ["@maldongmu/shared"],
  async headers() {
    return [
      {
        source: "/avatars/v1/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
    ];
  },
};
export default nextConfig;
