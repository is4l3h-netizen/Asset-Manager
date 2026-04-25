import { useMemo } from "react";
import { useJsonLd } from "./useJsonLd";

const SITE_URL = (import.meta.env.VITE_SITE_URL as string | undefined) ?? "";

function absolutize(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  if (!SITE_URL) return pathOrUrl;
  const path = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${SITE_URL}${path}`;
}

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function useBreadcrumbs(items: BreadcrumbItem[] | null) {
  const key = items
    ? items.map((i) => `${i.name}|${i.path}`).join(">>")
    : "";

  const data = useMemo(() => {
    if (!items || items.length === 0) return null;
    return {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: items.map((item, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: item.name,
        item: absolutize(item.path),
      })),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useJsonLd("breadcrumbs", data);
}
