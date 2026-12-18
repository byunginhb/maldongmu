import type { Metadata } from "next";

export const SITE_URL = "https://www.maldongmu.app";
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const SITE_IMAGE = { url: "/og.png", width: 2400, height: 1260, alt: "말동무" };

export function publicPageMetadata(
  path: `/${string}`,
  title: string,
  description: string,
  image = SITE_IMAGE,
): Metadata {
  const shareTitle = `${title} | 말동무`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "ko_KR",
      siteName: "말동무",
      url: path,
      title: shareTitle,
      description,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle,
      description,
      images: [image],
    },
  };
}
