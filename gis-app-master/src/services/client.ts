import axios, { AxiosError, CanceledError, InternalAxiosRequestConfig } from "axios";
import { getSession } from "@/utils/session";
import { requestFinished, requestStarted } from "@/components/AppLoader/loaderStore";

declare module "axios" {
  interface AxiosRequestConfig {
    skipAppLoader?: boolean;
  }
}

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BACKEND_API,
  headers: {
    "Content-Type": "application/json",
  },
});

const tracked = new WeakSet<InternalAxiosRequestConfig>();
const settle = (config?: InternalAxiosRequestConfig) => {
  if (config && tracked.has(config)) {
    tracked.delete(config);
    requestFinished();
  }
};

apiClient.interceptors.request.use((config) => {
  const token = getSession("token");
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (typeof FormData !== "undefined" && config.data instanceof FormData) config.headers.delete("Content-Type");
  if (typeof window !== "undefined" && !config.skipAppLoader && requestStarted()) tracked.add(config);
  return config;
});

apiClient.interceptors.response.use(
  (response) => {
    settle(response.config);
    return response;
  },
  (error) => {
    settle(error?.config);
    return Promise.reject(error);
  },
);

export default apiClient;

export { AxiosError, CanceledError };
