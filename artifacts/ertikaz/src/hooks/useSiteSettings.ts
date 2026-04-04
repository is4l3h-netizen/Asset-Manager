import { useQuery } from "@tanstack/react-query";

export type SiteSettings = Record<string, string>;

export const SETTINGS_QUERY_KEY = ["/api/settings"];

const API_BASE = import.meta.env.BASE_URL + "api";

async function fetchSettings(): Promise<SiteSettings> {
  const r = await fetch(`${API_BASE}/settings`);
  if (!r.ok) return {};
  const d = await r.json();
  return d.settings as SiteSettings;
}

export function useSiteSettings() {
  const { data, isLoading } = useQuery<SiteSettings>({
    queryKey: SETTINGS_QUERY_KEY,
    queryFn: fetchSettings,
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });

  return { settings: data ?? {}, loaded: !isLoading };
}
