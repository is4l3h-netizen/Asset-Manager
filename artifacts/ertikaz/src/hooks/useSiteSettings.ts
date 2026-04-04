import { useEffect, useState } from "react";

export type SiteSettings = Record<string, string>;

const API_BASE = import.meta.env.BASE_URL + "api";

let cachedSettings: SiteSettings | null = null;
let fetchPromise: Promise<SiteSettings> | null = null;

async function fetchSettings(): Promise<SiteSettings> {
  if (cachedSettings) return cachedSettings;
  if (fetchPromise) return fetchPromise;
  fetchPromise = fetch(`${API_BASE}/settings`)
    .then(r => r.json())
    .then(d => {
      cachedSettings = d.settings as SiteSettings;
      return cachedSettings;
    })
    .catch(() => ({} as SiteSettings));
  return fetchPromise;
}

export function useSiteSettings() {
  const [settings, setSettings] = useState<SiteSettings>(cachedSettings || {});
  const [loaded, setLoaded] = useState(!!cachedSettings);

  useEffect(() => {
    if (!cachedSettings) {
      fetchSettings().then(s => { setSettings(s); setLoaded(true); });
    }
  }, []);

  return { settings, loaded };
}
