import type { Metadata } from "next";

import { SITE_ORIGIN } from "@/lib/agent-content";

export const siteUrl = SITE_ORIGIN;

const title = "AP";
const description =
  "Alex Phan is an angel investor and growth advisor based in New York City, and a former growth engineer at Rho and Browserbase.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: title,
    template: "%s | AP",
  },
  description,
  alternates: {
    canonical: "/",
    types: {
      "text/markdown": "/llms.txt",
    },
  },
  authors: [{ name: "Alex Phan", url: "/" }],
  creator: "Alex Phan",
  publisher: "Alex Phan",
  category: "technology",
  openGraph: {
    title,
    description,
    url: "/",
    siteName: "Alex Phan",
    images: [
      {
        url: "/opengraph-image.png",
        width: 2400,
        height: 1350,
        alt: "AP — Alex Phan",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    creator: "@alexdphan",
    images: ["/opengraph-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

/** Title, description, canonical and share details for a page other than home. */
export function pageMetadata(page: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  const shareTitle = `${page.title} | Alex Phan`;
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: page.path },
    openGraph: {
      ...metadata.openGraph,
      title: shareTitle,
      description: page.description,
      url: page.path,
    },
    twitter: {
      ...metadata.twitter,
      title: shareTitle,
      description: page.description,
    },
  };
}

const personId = `${siteUrl}/#alex-phan`;
const websiteId = `${siteUrl}/#website`;

const person = {
  "@type": "Person",
  "@id": personId,
  name: "Alex Phan",
  alternateName: ["AP", "@alexdphan"],
  url: `${siteUrl}/`,
  image: `${siteUrl}/alex.jpg`,
  description,
  jobTitle: ["Angel investor", "Growth advisor"],
  homeLocation: { "@type": "City", name: "New York City" },
  sameAs: [
    "https://linkedin.com/in/alexanderdphan",
    "https://x.com/alexdphan",
  ],
  knowsAbout: [
    "Angel investing",
    "Growth advising",
    "Growth engineering",
    "Startups",
  ],
};

const website = {
  "@type": "WebSite",
  "@id": websiteId,
  url: `${siteUrl}/`,
  name: "Alex Phan",
  alternateName: "AP",
  inLanguage: "en",
  publisher: { "@id": personId },
};

/** Structured data for one page. Each page describes itself, not the home page. */
export function pageJsonLd(page: {
  type: "ProfilePage" | "AboutPage" | "ContactPage" | "WebPage";
  path: string;
  name: string;
  description?: string;
}) {
  const url = `${siteUrl}${page.path}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": page.type,
        "@id": `${url}#webpage`,
        url,
        name: page.name,
        description: page.description ?? description,
        inLanguage: "en",
        isPartOf: { "@id": websiteId },
        // Privacy is about the website; every other page is about Alex.
        ...(page.type === "WebPage"
          ? { about: { "@id": websiteId } }
          : { mainEntity: { "@id": personId } }),
      },
      person,
      website,
    ],
  };
}
