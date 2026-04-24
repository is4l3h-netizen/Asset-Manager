import { useEffect } from "react";

const SITE_URL = (import.meta.env.VITE_SITE_URL as string | undefined) ?? "";
const SITE_NAME = "جمعية ارتكاز";
const DEFAULT_DESCRIPTION =
  "جمعية ارتكاز لإدارة المخاطر والأزمات — مرجع وطني سعودي لتطوير الكوادر، تقييم المخاطر المؤسسية، وبناء جاهزية المجتمع للأزمات والطوارئ، انسجاماً مع رؤية المملكة 2030.";
const DEFAULT_IMAGE = "/images/hero-main.jpg";

export interface DocumentMeta {
  title: string;
  description?: string;
  image?: string;
  path?: string;
  type?: "website" | "article";
}

function setMetaByAttr(attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(
    `meta[${attr}="${key}"]`,
  );
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setLink(rel: string, href: string) {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

function absolutize(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  if (!SITE_URL) return pathOrUrl;
  const path = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${SITE_URL}${path}`;
}

export function useDocumentMeta(meta: DocumentMeta) {
  const {
    title,
    description = DEFAULT_DESCRIPTION,
    image = DEFAULT_IMAGE,
    path,
    type = "website",
  } = meta;

  useEffect(() => {
    const fullTitle = title
      ? `${title} | ${SITE_NAME}`
      : `${SITE_NAME} لإدارة المخاطر والأزمات`;
    document.title = fullTitle;

    const url = absolutize(
      path ?? (typeof window !== "undefined" ? window.location.pathname : "/"),
    );
    const imageUrl = absolutize(image);

    setMetaByAttr("name", "description", description);

    setMetaByAttr("property", "og:type", type);
    setMetaByAttr("property", "og:site_name", SITE_NAME);
    setMetaByAttr("property", "og:locale", "ar_SA");
    setMetaByAttr("property", "og:title", fullTitle);
    setMetaByAttr("property", "og:description", description);
    setMetaByAttr("property", "og:url", url);
    setMetaByAttr("property", "og:image", imageUrl);
    setMetaByAttr("property", "og:image:secure_url", imageUrl);
    setMetaByAttr("property", "og:image:alt", title || SITE_NAME);

    setMetaByAttr("name", "twitter:card", "summary_large_image");
    setMetaByAttr("name", "twitter:title", fullTitle);
    setMetaByAttr("name", "twitter:description", description);
    setMetaByAttr("name", "twitter:image", imageUrl);
    setMetaByAttr("name", "twitter:image:alt", title || SITE_NAME);

    setLink("canonical", url);
  }, [title, description, image, path, type]);
}
