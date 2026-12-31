import type { Metadata } from "next";
import { JetBrains_Mono, Outfit, Work_Sans } from "next/font/google";
import { LanguageProvider } from "@/components/LanguageProvider";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-outfit",
  display: "swap",
});

const workSans = Work_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-work-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://recordlab.cv";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Record Labs: Minimalist Music Player Built in Rust",
    template: "%s | Record Labs",
  },
  description:
    "A minimalist, modern, lightweight music player built with Rust. Download for Windows, macOS, Linux, and Android. iOS coming soon.",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/record-labs-icon.png", type: "image/png" },
    ],
    apple: "/record-labs-icon.png",
  },
  openGraph: {
    title: "Record Labs: Minimalist Music Player Built in Rust",
    description:
      "Lightweight native music playback with synced lyrics, Listen Together, and Connect. Available for Windows, macOS, Linux, and Android.",
    url: siteUrl,
    siteName: "Record Labs",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Record Labs: Minimalist Music Player Built in Rust",
    description:
      "Minimalist, modern, lightweight music player built in Rust for Windows, macOS, Linux, and Android. iOS coming soon.",
  },
  verification: {
    google: "3K22AO2mUvls8f-V8VxW2ANDpHWUiBiSSTQmv6K8j9Y",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${workSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-studio text-ink antialiased selection:bg-[#FF3B30]/30 selection:text-[#F5F3F1]">
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
