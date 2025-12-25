import { siteConfig } from "@/lib/config";

export function JsonLd() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: siteConfig.name,
    description: siteConfig.description,
    url: siteConfig.url,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Web Browser",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    author: {
      "@type": "Person",
      name: siteConfig.author,
      url: siteConfig.authorGithubUrl,
    },
    potentialAction: {
      "@type": "UseAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: siteConfig.url,
      },
      name: "Format JSON",
    },
    featureList: [
      "JSON formatting",
      "JSON validation",
      "JSON minification",
      "Syntax highlighting",
      "Copy to clipboard",
      "Download as file",
      "Share JSON",
      "Dark mode support",
    ],
    screenshot: {
      "@type": "ImageObject",
      url: `${siteConfig.url}/image.png`,
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "5",
      ratingCount: "1",
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
    />
  );
}
