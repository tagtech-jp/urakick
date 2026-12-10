import { ImageResponse } from "next/og";

// Static export (output: "export") requires explicit force-static on metadata image routes.
export const dynamic = "force-static";

export const size = { width: 512, height: 512 };
export const contentType = "image/png";

// 裏キック団 favicon: angular "K" (Kick) in Kick green on the site's dark background.
// Drawn with plain divs so it renders identically in next/og (satori) and stays legible at 16px.
// Replaces the old UKD favicon.ico/icon.png (removed in the same series of commits).
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "#0B0D0F",
          borderRadius: 104,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 120,
            top: 104,
            width: 80,
            height: 304,
            background: "#53FC18",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 185,
            top: 216,
            width: 245,
            height: 80,
            background: "#53FC18",
            transform: "rotate(-42deg)",
            transformOrigin: "left center",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 185,
            top: 216,
            width: 255,
            height: 80,
            background: "#53FC18",
            transform: "rotate(40deg)",
            transformOrigin: "left center",
          }}
        />
      </div>
    ),
    { ...size }
  );
}
