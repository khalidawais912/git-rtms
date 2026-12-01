"use client";
import { useEffect, useState } from "react";
import apiClient from "@/services/client";

export const SHARED_DATA_TTL_MS = 5 * 60 * 1000;

const cache = new Map<string, { at: number; request: Promise<unknown[]> }>();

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

export const clearSharedData = (endpoint?: string) => (endpoint ? cache.delete(endpoint) : cache.clear());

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
