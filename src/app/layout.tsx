import type { Metadata } from "next";
import {
  JetBrains_Mono,
  Architects_Daughter,
  DM_Sans,
  Space_Mono,
  Oxanium,
  Source_Code_Pro,
  Merriweather,
  Source_Serif_4,
  Outfit,
  Libre_Baskerville,
  Lora,
  IBM_Plex_Mono,
  Open_Sans,
  Antic,
  Geist,
  Geist_Mono,
} from "next/font/google";

import "./globals.css";
import { Providers } from "@/context/providers";
import { META_THEME_COLORS, siteConfig } from "@/lib/config";
import { JsonLd } from "@/components/seo/json-ld";

// =======================
// GOOGLE FONT REGISTRY
// =======================

// handwriting / notebook
const architectsDaughter = Architects_Daughter({
  variable: "--font-architects-daughter",
  weight: "400",
  preload: false,
  subsets: ["latin"],
});

// ui sans
const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  preload: false,
  subsets: ["latin"],
});

// monospace themes
const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  weight: ["400", "700"],
  preload: false,
  subsets: ["latin"],
});

const oxanium = Oxanium({
  variable: "--font-oxanium",
  preload: false,
  subsets: ["latin"],
});

const sourceCodePro = Source_Code_Pro({
  variable: "--font-source-code-pro",
  preload: false,
  subsets: ["latin"],
});

// serif themes
const merriweather = Merriweather({
  variable: "--font-merriweather",
  preload: false,
  subsets: ["latin"],
});

const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif-4",
  preload: false,
  subsets: ["latin"],
});

const libreBaskerville = Libre_Baskerville({
  variable: "--font-libre-baskerville",
  weight: ["400", "700"],
  preload: false,
  subsets: ["latin"],
});

const lora = Lora({
  variable: "--font-lora",
  preload: false,
  subsets: ["latin"],
});

// sans-serif themes
const outfit = Outfit({
  variable: "--font-outfit",
  preload: false,
  subsets: ["latin"],
});

const openSans = Open_Sans({
  variable: "--font-open-sans",
  preload: false,
  subsets: ["latin"],
});

const antic = Antic({
  variable: "--font-antic",
  weight: "400",
  preload: false,
  subsets: ["latin"],
});

// monospace alternates
const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  weight: ["400", "700"],
  preload: false,
  subsets: ["latin"],
});

// already used in many themes
const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  preload: false,
  subsets: ["latin"],
});

// Next.js provides Geist fonts through Google Fonts
const geist = Geist({
  variable: "--font-geist",
  preload: false,
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  preload: false,
  subsets: ["latin"],
});

// =======================

export const metadata: Metadata = {
  // Basic metadata
  title: {
    default: siteConfig.title,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: siteConfig.keywords,
  authors: [{ name: siteConfig.author, url: siteConfig.authorGithubUrl }],
  creator: siteConfig.author,
  publisher: siteConfig.name,

  // Application info
  applicationName: siteConfig.name,
  generator: "Next.js",
  referrer: "origin-when-cross-origin",

  // Canonical URL
  metadataBase: new URL(siteConfig.url),
  alternates: {
    canonical: "/",
  },

  // Open Graph metadata for social sharing
  openGraph: {
    type: siteConfig.openGraph.type as "website",
    locale: siteConfig.openGraph.locale,
    url: siteConfig.url,
    title: siteConfig.title,
    description: siteConfig.description,
    siteName: siteConfig.openGraph.siteName,
    images: [
      {
        url: "/image.png",
        width: 1200,
        height: 630,
        alt: siteConfig.title,
      },
    ],
  },

  // Twitter Card metadata
  twitter: {
    card: siteConfig.twitter.card as "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
    images: ["/image.png"],
    creator: siteConfig.twitter.creator,
  },

  // Icons configuration
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icon-48.png", type: "image/png", sizes: "48x48" },
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/icon-512.png", type: "image/png", sizes: "512x512" },
    ],
    shortcut: "/favicon.ico",
    apple: "/icon-192.png",
  },

  // Robots directive
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  // Category for app stores
  category: "developer tools",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <JsonLd />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                if (localStorage.theme === 'dark' || ((!('theme' in localStorage) || localStorage.theme === 'system') && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                  document.querySelector('meta[name="theme-color"]').setAttribute('content', '${META_THEME_COLORS.dark}')
                }
                if (localStorage.layout) {
                  document.documentElement.classList.add('layout-' + localStorage.layout)
                }
              } catch (_) {}
            `,
          }}
        />
        <meta name="theme-color" content={META_THEME_COLORS.light} />
      </head>
      <body
        suppressHydrationWarning
        className={[
          jetbrainsMono.variable,
          architectsDaughter.variable,
          dmSans.variable,
          spaceMono.variable,
          oxanium.variable,
          sourceCodePro.variable,
          merriweather.variable,
          sourceSerif.variable,
          outfit.variable,
          libreBaskerville.variable,
          lora.variable,
          ibmPlexMono.variable,
          openSans.variable,
          antic.variable,
          geist.variable,
          geistMono.variable,
          "antialiased",
        ].join(" ")}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
