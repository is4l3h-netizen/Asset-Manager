import { useEffect } from "react";

export function useJsonLd(id: string, data: Record<string, unknown> | null) {
  useEffect(() => {
    const selector = `script[type="application/ld+json"][data-jsonld="${id}"]`;
    let el = document.head.querySelector<HTMLScriptElement>(selector);

    if (!data) {
      if (el) el.remove();
      return;
    }

    if (!el) {
      el = document.createElement("script");
      el.setAttribute("type", "application/ld+json");
      el.setAttribute("data-jsonld", id);
      document.head.appendChild(el);
    }
    el.textContent = JSON.stringify(data);

    return () => {
      const current = document.head.querySelector<HTMLScriptElement>(selector);
      if (current) current.remove();
    };
  }, [id, data]);
}
