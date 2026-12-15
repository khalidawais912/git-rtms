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
