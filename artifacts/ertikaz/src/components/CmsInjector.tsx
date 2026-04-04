import { useEffect, useRef } from "react";
import { useSiteSettings } from "@/hooks/useSiteSettings";

export default function CmsInjector() {
  const { settings, loaded } = useSiteSettings();
  const gtmInjected = useRef(false);
  const gaInjected = useRef(false);

  useEffect(() => {
    if (!loaded) return;

    const primary = settings["color_primary"] || "228 57% 22%";
    const accent = settings["color_accent"] || "37 66% 47%";
    const root = document.documentElement;
    root.style.setProperty("--primary", primary);
    root.style.setProperty("--accent", accent);

    let styleEl = document.getElementById("cms-custom-css") as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = "cms-custom-css";
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = settings["custom_css"] || "";

    const siteVerification = settings["google_site_verification"];
    if (siteVerification && !document.querySelector(`meta[name="google-site-verification"]`)) {
      const meta = document.createElement("meta");
      meta.name = "google-site-verification";
      meta.content = siteVerification;
      document.head.appendChild(meta);
    }

    const gtmId = settings["google_tag_manager_id"];
    if (gtmId && !gtmInjected.current) {
      gtmInjected.current = true;
      const script = document.createElement("script");
      script.textContent = `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`;
      document.head.appendChild(script);
    }

    const gaId = settings["google_analytics_id"];
    if (gaId && !gaInjected.current) {
      gaInjected.current = true;
      const script1 = document.createElement("script");
      script1.async = true;
      script1.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`;
      document.head.appendChild(script1);
      const script2 = document.createElement("script");
      script2.textContent = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');`;
      document.head.appendChild(script2);
    }

    const headerScripts = settings["header_scripts"];
    if (headerScripts) {
      let el = document.getElementById("cms-header-scripts");
      if (!el) {
        el = document.createElement("div");
        el.id = "cms-header-scripts";
        el.innerHTML = headerScripts;
        document.head.appendChild(el);
      }
    }
  }, [loaded, settings]);

  if (!loaded) return null;

  const whatsappEnabled = settings["whatsapp_enabled"] !== "false";
  const whatsappNumber = settings["whatsapp_number"];
  const whatsappMessage = settings["whatsapp_message"] || "";

  if (!whatsappEnabled || !whatsappNumber) return null;

  const href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 left-6 z-50 flex items-center justify-center w-14 h-14 rounded-full shadow-lg transition-transform hover:scale-110"
      style={{ background: "#25D366" }}
      title="تواصل معنا عبر واتساب"
      aria-label="واتساب"
    >
      <svg width="28" height="28" viewBox="0 0 24 24" fill="white">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
      </svg>
    </a>
  );
}
