"use client";
import { useCallback, useEffect, useState } from "react";

export const useBigScreen = () => {
  const [bigScreen, setBigScreen] = useState(false);

  useEffect(() => {
    const onChange = () => {
      if (!document.fullscreenElement) setBigScreen(false);
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const toggleBigScreen = useCallback(async () => {
    const on = !bigScreen;
    setBigScreen(on);
    try {
      if (on && !document.fullscreenElement) await document.documentElement.requestFullscreen();
      if (!on && document.fullscreenElement) await document.exitFullscreen();
    } catch {
    }
  }, [bigScreen]);

  return { bigScreen, toggleBigScreen };
};
