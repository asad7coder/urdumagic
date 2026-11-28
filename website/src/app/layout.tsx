import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import UrduMagicInit from "@/components/UrduMagicInit";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://urdumagic.vercel.app"),
  title: {
    default: "UrduMagic — 100% Offline Urdu, Roman Urdu & English Translation Library",
    template: "%s | UrduMagic",
  },
  description:
    "UrduMagic is a zero-config, 100% offline JavaScript & TypeScript npm library for whole-site, section-only, and line-by-line English, Urdu script, and Roman Urdu translation with Next.js SSR and React hooks.",
  keywords: [
    "urdumagic",
    "urdumagic npm",
    "urdu translation javascript",
    "roman urdu to urdu",
    "urdu script transliteration",
    "offline urdu dictionary",
    "nextjs urdu rtl",
    "react urdu translation",
  ],
  authors: [{ name: "Muhammad Asad", url: "https://github.com/asad7coder" }],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: "https://urdumagic.vercel.app",
    siteName: "UrduMagic",
    title: "UrduMagic — 100% Offline Urdu, Roman Urdu & English Translation",
    description:
      "Transform any website into Urdu script, Roman Urdu, or English with zero API keys. 10,000+ offline dictionary, Next.js SSR, React hooks, and RTL typography.",
    images: [{ url: "/urdumagic-dark.png", width: 1481, height: 360, alt: "UrduMagic Logo" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "UrduMagic — Offline Urdu & Roman Urdu Translation Library",
    description:
      "100% offline JavaScript/TypeScript library for English, Urdu script, and Roman Urdu on the web.",
    images: ["/urdumagic-dark.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
    },
  },
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "UrduMagic",
  alternateName: "urdumagic",
  applicationCategory: "DeveloperApplication",
  operatingSystem: "Web, Node.js",
  url: "https://urdumagic.vercel.app",
  softwareVersion: "0.5.0",
  license: "https://opensource.org/licenses/MIT",
  description:
    "100% offline JavaScript and TypeScript library for English, Urdu script, and Roman Urdu translation, transliteration, and RTL layout.",
  sameAs: [
    "https://www.npmjs.com/package/urdumagic",
    "https://github.com/asad7coder/urdumagic",
  ],
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/*
          Warm up the connection to Google Fonts CDN so the Noto Nastaliq Urdu
          font (injected by the UrduMagic library on Urdu activation) loads faster.
          This does NOT add an external dependency — the library already loads
          this font when the user switches to Urdu mode.
        */}
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <UrduMagicInit />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}

