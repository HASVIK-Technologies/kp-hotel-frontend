"use client";

import { publicApi } from "@/services/api";
import type { PublicContent } from "@/types/api";
import { HALLS } from "@/content/events";
import { GALLERY } from "@/content/gallery";
import { OFFERS } from "@/content/offers";
import { useCachedResource } from "./useCachedResource";

/** What the site showed before staff could edit it. Used only if the API can't be reached, so the pages are never blank. */
const FALLBACK: PublicContent = { gallery: GALLERY, halls: HALLS, offers: OFFERS };

/**
 * Gallery, banquet halls and offers managed by staff (Admin → Offers / Banquet halls / Gallery). Shared and cached for a minute.
 * `loading` is true until the first answer; if the API is down the bundled defaults are returned instead.
 */
export function useContent() {
  const { data, error, loading, reload } = useCachedResource("content", () => publicApi.content(), 60_000);
  const content = data ?? (error ? FALLBACK : undefined);
  return {
    gallery: content?.gallery ?? [],
    halls: content?.halls ?? [],
    offers: content?.offers ?? [],
    loading: !content && loading,
    /** Showing bundled defaults because the API failed. */
    stale: !data && !!error,
    reload,
  };
}
