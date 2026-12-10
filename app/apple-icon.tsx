import { ImageResponse } from "next/og";

// Static export (output: "export") requires explicit force-static on metadata image routes.
export const dynamic = "force-static";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// Apple touch icon: full-bleed square (iOS applies its own corner mask).
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "#0B0D0F",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 42,
            top: 37,
            width: 28,
            height: 107,
            background: "#53FC18",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 65,
            top: 76,
            width: 86,
            height: 28,
            background: "#53FC18",
            transform: "rotate(-42deg)",
            transformOrigin: "left center",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 65,
            top: 76,
            width: 90,
            height: 28,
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
