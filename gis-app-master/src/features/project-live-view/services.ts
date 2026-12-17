import apiClient from "@/services/client";
import { SINGLE_PROJECT_DASHBOARD_API } from "@/services/endpoints";
import { SourceProject } from "./types";

export const fetchProjectDashboard = async (id: number, visitId: number) => {
  const { data } = await apiClient.get(SINGLE_PROJECT_DASHBOARD_API, { params: { projectid: id, visitId } });
  if (!data?.data) throw new Error(data?.responseMessage || "Project not found");
  return data.data as SourceProject;
};
