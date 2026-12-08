"use client";
import {useState,useEffect} from "react";
import {fetchSiteMedia, MediaAsset} from "./api";
export function useSiteMedia() {
  const [media,setMedia]=useState<MediaAsset[]>([]);
  useEffect(() => {
    let controller: AbortController;
    function refresh() {
      controller?.abort();
      const request = new AbortController();
      controller = request;
      fetchSiteMedia(request.signal).then(items => {
        if (!request.signal.aborted) setMedia(items);
      });
    }
    refresh();
    window.addEventListener("focus", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      controller.abort();
      window.removeEventListener("focus", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, []);

  return media;
}
