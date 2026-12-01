"use client";
import { useEffect, useState } from "react";
import apiClient from "@/services/client";

/** How long a loaded list is reused before the next page asks the server again */
export const SHARED_DATA_TTL_MS = 5 * 60 * 1000;

const cache = new Map<string, { at: number; request: Promise<unknown[]> }>();

/**
 * One request per endpoint, shared by every component that asks for it: the first one sends it,
 * the others wait for the same answer, which is kept for SHARED_DATA_TTL_MS. A failed request is
 * forgotten so the next caller tries again.
 */
export const loadShared = <T>(endpoint: string, now = Date.now()): Promise<T[]> => {
  const hit = cache.get(endpoint);
  if (hit && now - hit.at < SHARED_DATA_TTL_MS) return hit.request as Promise<T[]>;

  const request = apiClient
    .get(endpoint)
    .then((res) => (res.data?.data ?? []) as T[])
    .catch((err) => {
      cache.delete(endpoint);
      throw err;
    });
  cache.set(endpoint, { at: now, request });
  return request;
};

/** Forget the shared lists (tests; or after an item of one of them was added or changed) */
export const clearSharedData = (endpoint?: string) => (endpoint ? cache.delete(endpoint) : cache.clear());

/**
 * A read-only list shared across the page, e.g. the District / Sector / User options of every
 * projects table on the dashboard. Use useData instead where the list is edited and reloaded.
 */
const useSharedData = <T>(endpoint: string) => {
  const [data, setData] = useState<T[]>([]);

  useEffect(() => {
    let live = true;
    loadShared<T>(endpoint)
      .then((rows) => live && setData(rows))
      .catch((err) => console.error(`${endpoint} error:`, err));
    return () => {
      live = false;
    };
  }, [endpoint]);

  return { data };
};

export default useSharedData;
