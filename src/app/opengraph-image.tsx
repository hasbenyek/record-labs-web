import { ImageResponse } from "next/og";

export const alt = "Record Labs: Minimalist Music Player Built in Rust";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#090A0C",
          color: "#F5F3F1",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 84px",
          fontFamily: "system-ui, sans-serif",
          borderBottom: "4px solid #FF3B30",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div
            style={{
              width: "52px",
              height: "52px",
              borderRadius: "10px",
              background: "#F5F3F1",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="30" height="30" viewBox="0 0 5 5" fill="none">
              <rect x="0" y="0" width="1" height="5" fill="#171614" />
              <rect x="1" y="0" width="3" height="1" fill="#171614" />
              <rect x="4" y="1" width="1" height="1" fill="#171614" />
              <rect x="1" y="2" width="3" height="1" fill="#171614" />
              <rect x="3" y="3" width="1" height="1" fill="#171614" />
              <rect x="4" y="4" width="1" height="1" fill="#171614" />
            </svg>
          </div>
          <span style={{ fontSize: "30px", fontWeight: 700, letterSpacing: "-0.02em" }}>
            Record Labs
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "880px" }}>
          <div
            style={{
              fontSize: "68px",
              fontWeight: 800,
              lineHeight: 1.06,
              letterSpacing: "-0.03em",
            }}
          >
            Minimalist music playback, built in Rust.
          </div>
          <div style={{ fontSize: "26px", color: "#A1A6B3", lineHeight: 1.4 }}>
            Lightweight dark studio interface for Windows, macOS, Linux, and Android. iOS coming soon.
          </div>
        </div>

        <div style={{ display: "flex", gap: "24px", fontSize: "20px", color: "#A1A6B3" }}>
          <span>Windows (.msi)</span>
          <span>macOS (.dmg)</span>
          <span>Linux (.deb / .rpm / AppImage / Arch)</span>
          <span>Android (.apk)</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
