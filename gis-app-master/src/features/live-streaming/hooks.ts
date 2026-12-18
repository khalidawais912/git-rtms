"use client";
import { RefObject, useCallback, useEffect, useState } from "react";
import { LIVE_THEME_KEY } from "./constants";
import { LiveTheme } from "./enums";
import { fetchLiveReports } from "./services";
import { LiveQuery, LiveReports } from "./types";

const safely = (fn: () => void) => {
  try {
    fn();
  } catch {
    return;
  }
};

export const useLiveReports = (query: LiveQuery) => {
  const [reports, setReports] = useState<LiveReports>();
  const [error, setError] = useState(false);

  const key = JSON.stringify(query);

  useEffect(() => {
    let live = true;
    setReports(undefined);
    setError(false);
    fetchLiveReports(JSON.parse(key) as LiveQuery)
      .then((r) => live && setReports(r))
      .catch(() => live && setError(true));
    return () => {
      live = false;
    };
  }, [key]);

  return { reports, error };
};

export const useLiveTheme = () => {
  const [theme, setTheme] = useState(LiveTheme.Light);

  useEffect(() => {
    safely(() => {
      const saved = localStorage.getItem(LIVE_THEME_KEY);
      if (saved === LiveTheme.Light || saved === LiveTheme.Dark) setTheme(saved);
    });
  }, []);

  const toggle = useCallback(() => {
    setTheme((now) => {
      const next = now === LiveTheme.Dark ? LiveTheme.Light : LiveTheme.Dark;
      safely(() => localStorage.setItem(LIVE_THEME_KEY, next));
      return next;
    });
  }, []);

  return { theme, toggle };
};

export const useFullscreen = (ref: RefObject<HTMLElement>) => {
  const [active, setActive] = useState(false);

  useEffect(() => {
    const sync = () => setActive(document.fullscreenElement === ref.current);
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, [ref]);

  const toggle = useCallback(() => {
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
    else void ref.current?.requestFullscreen?.().catch(() => undefined);
  }, [ref]);

  return { active, toggle };
};

export const useAutoplayInView = (ref: RefObject<HTMLVideoElement>) => {
  useEffect(() => {
    const video = ref.current;
    if (!video || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void video.play()?.catch(() => undefined);
        else video.pause();
      },
      { threshold: 0.4 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [ref]);
};
