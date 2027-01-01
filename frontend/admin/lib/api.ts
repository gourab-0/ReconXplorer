import axios, { type InternalAxiosRequestConfig } from "axios";
import { createClient } from "@/lib/supabase/client";

const API_URL = "/api/proxy";
const DASHBOARD_URL = process.env.NEXT_PUBLIC_DASHBOARD_URL || "http://localhost:3000";

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

// Forward the Supabase access token to the backend API.
api.interceptors.request.use(async (config) => {
    const { data: { session } } = await createClient().auth.getSession();
    if (session) config.headers.Authorization = `Bearer ${session.access_token}`;
    return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;
    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;
    const supabase = createClient();
    const { data: { session }, error: refreshError } = await supabase.auth.refreshSession();
    if (session && !refreshError) {
      originalRequest.headers.Authorization = `Bearer ${session.access_token}`;
      return api(originalRequest);
    }

    if (typeof window !== "undefined") {
      window.location.href = `${DASHBOARD_URL}/login`;
    }
    return Promise.reject(error);
  },
);

export const getAdminStats = async () => {
  const response = await api.get("/admin/stats");
  return response.data;
};

export const getUsers = async () => {
  const response = await api.get("/admin/users");
  return response.data;
};

export const getCurrentUser = async () => {
    const response = await api.get("/auth/me");
    return response.data;
};

export const signOut = async () => {
    const { error } = await createClient().auth.signOut({ scope: "local" });
    if (error) throw new Error(error.message);
};

export const getSystemHealth = async () => {
  const response = await api.get("/admin/health");
  return response.data;
};

export const getThreatIntelStatus = async () => {
  const response = await api.get("/admin/threat-intel");
  return response.data;
};

export const getAllScans = async () => {
    const response = await api.get("/admin/scans");
    return response.data;
};

export const getNotifications = async () => {
    try {
        const response = await api.get("/admin/notifications");
        return response.data;
    } catch {
        return [];
    }
};

export const getAuditLogs = async () => {
    const response = await api.get("/admin/audit-logs");
    return response.data;
};

// Admin Management Actions
export const resetAllApiUsage = async () => {
    const response = await api.post("/admin/config/reset-api-usage");
    return response.data;
};

export const updateDefaultApiLimit = async (limit: number) => {
    const response = await api.post("/admin/config/default-limit", { default_limit: limit });
    return response.data;
};

export const resetUserApiKey = async (userId: string) => {
    const response = await api.post(`/admin/users/${userId}/reset-api-key`);
    return response.data;
};

export const adjustUserLimit = async (userId: string, limit: number) => {
    const response = await api.post(`/admin/users/${userId}/limit`, { limit });
    return response.data;
};

export const suspendUser = async (userId: string) => {
    const response = await api.post(`/admin/users/${userId}/suspend`);
    return response.data;
};

export const deleteUser = async (userId: string) => {
    const response = await api.delete(`/admin/users/${userId}`);
    return response.data;
};

export const deleteScan = async (scanId: string) => {
    const response = await api.delete(`/admin/scans/${scanId}`);
    return response.data;
};

export const updateAdminSettings = async (settings: any) => {
    const response = await api.post("/admin/config/settings", settings);
    return response.data;
};

export default api;
