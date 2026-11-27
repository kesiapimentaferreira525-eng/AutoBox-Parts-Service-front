import axios, { AxiosError } from "axios";

const TOKEN_STORAGE_KEY = "autobox_token";
export const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

export const authStorage = {
  getToken: (): string | null => localStorage.getItem(TOKEN_STORAGE_KEY),
  setToken: (token: string): void => localStorage.setItem(TOKEN_STORAGE_KEY, token),
  clearToken: (): void => localStorage.removeItem(TOKEN_STORAGE_KEY),
};

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:8081/api",
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = authStorage.getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string; error?: string; errors?: Record<string, string> }>) => {
    if (error.response?.status === 401) {
      authStorage.clearToken();
      if (window.location.pathname !== "/login") window.location.href = "/login";
    }
    const body = error.response?.data;
    const msg = body?.message || body?.error || Object.values(body?.errors ?? {})[0]
      || "Erro ao comunicar com o servidor.";
    return Promise.reject(new Error(msg));
  }
);
