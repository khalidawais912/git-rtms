import apiClient from "@/services/client";
import { LOGIN_API } from "@/services/endpoints";
import { clearSession } from "@/utils/session";
import { LoginFormData } from "../schema";
import { LoginData, LoginResponse } from "../types";

export const login = async (formData: LoginFormData): Promise<LoginData> => {
  clearSession();
  const { data } = await apiClient.post<LoginResponse>(LOGIN_API, formData);
  if (data.responseCode !== 200) throw new Error(data.responseMessage);
  return data.data;
};
