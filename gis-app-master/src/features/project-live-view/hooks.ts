"use client";
import { useEffect, useState } from "react";
import { fetchProjectDashboard } from "./services";
import { ProjectView } from "./types";
import { buildProjectView } from "./utils";

export const useProjectView = (id: number, visitId: number) => {
  const [project, setProject] = useState<ProjectView>();
  const [error, setError] = useState(false);

  useEffect(() => {
    let live = true;
    setProject(undefined);
    setError(false);
    fetchProjectDashboard(id, visitId)
      .then((data) => live && setProject(buildProjectView(data, visitId)))
      .catch(() => live && setError(true));
    return () => {
      live = false;
    };
  }, [id, visitId]);

  return { project, error };
};

export const useChartReady = (delayMs: number) => {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const body = document.body;
    const start = () => {
      if (timer !== undefined || body.classList.contains("app-loading")) return;
      observer.disconnect();
      timer = setTimeout(() => setReady(true), delayMs);
    };
    const observer = new MutationObserver(start);
    observer.observe(body, { attributes: true, attributeFilter: ["class"] });
    start();
    return () => {
      observer.disconnect();
      if (timer !== undefined) clearTimeout(timer);
    };
  }, [delayMs]);

  return ready;
};
