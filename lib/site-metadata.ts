import type { Metadata } from "next";

// Shared OGP/Twitter card image (1200x630, cropped from hero-poster.jpg).
// Resolved against metadataBase in app/layout.tsx.
export const OG_IMAGE = {
  url: "/og-image.jpg",
  width: 1200,
  height: 630,
  alt: "The Back Kick Gang / 裏キック団",
};

/** Per-page openGraph/twitter metadata with the shared large card image. */
export function pageSocialMetadata(
  title: string,
  description: string,
  url?: string,
): Pick<Metadata, "openGraph" | "twitter"> {
  return {
    openGraph: {
      title,
      description,
      type: "website",
      ...(url ? { url } : {}),
      siteName: "The Back Kick Gang / 裏キック団",
      locale: "ja_JP",
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [OG_IMAGE.url],
    },
  };
}
