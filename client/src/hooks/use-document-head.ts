import { useEffect } from "react";

interface DocumentHeadOptions {
  title?: string;
  description?: string;
  ogImage?: string;
  ogType?: "website" | "profile" | "article";
  canonicalPath?: string;
  noIndex?: boolean;
}

const DEFAULT_OG_IMAGE = "/images/instructors/placeholder.webp";
const SITE_NAME = "이비씨에듀(EBC Edu)";

function upsertMeta(attrName: "name" | "property", attrValue: string, content: string) {
  let el = document.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertLink(rel: string, href: string) {
  let el = document.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

export function useDocumentHead({
  title,
  description,
  ogImage,
  ogType = "website",
  canonicalPath,
  noIndex = false,
}: DocumentHeadOptions) {
  useEffect(() => {
    const siteOrigin =
      (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, "") ||
      window.location.origin;
    const currentUrl = canonicalPath
      ? `${siteOrigin}${canonicalPath}`
      : `${siteOrigin}${window.location.pathname}`;

    if (title) {
      document.title = title;
      upsertMeta("property", "og:title", title);
      upsertMeta("name", "twitter:title", title);
    }

    if (description) {
      upsertMeta("name", "description", description);
      upsertMeta("property", "og:description", description);
      upsertMeta("name", "twitter:description", description);
    }

    upsertMeta("property", "og:site_name", SITE_NAME);
    upsertMeta("property", "og:type", ogType);
    upsertMeta("property", "og:url", currentUrl);
    upsertMeta("name", "twitter:card", "summary_large_image");

    const imageUrl = ogImage
      ? ogImage.startsWith("http")
        ? ogImage
        : `${siteOrigin}${ogImage}`
      : `${siteOrigin}${DEFAULT_OG_IMAGE}`;
    upsertMeta("property", "og:image", imageUrl);
    upsertMeta("name", "twitter:image", imageUrl);

    upsertMeta("name", "robots", noIndex ? "noindex, nofollow" : "index, follow");
    upsertLink("canonical", currentUrl);
  }, [title, description, ogImage, ogType, canonicalPath, noIndex]);
}
