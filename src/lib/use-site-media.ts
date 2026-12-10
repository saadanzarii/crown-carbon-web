"use client";
import { useEffect, useState } from "react";
import { fetchSiteMedia, MediaAsset } from "./api";

export function useSiteMedia() {
  const [media, setMedia] = useState<MediaAsset[]>([]);
  useEffect(() => {
    const request = new AbortController();
    fetchSiteMedia(request.signal).then(items => {
      if (!request.signal.aborted) setMedia(items);
    });
    return () => request.abort();
  }, []);
  return media;
}
