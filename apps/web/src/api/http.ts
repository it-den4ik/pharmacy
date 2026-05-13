import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000";

const http = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  params?: Record<string, string | number | boolean | undefined>;
  headers?: Record<string, string>;
};

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  try {
    const response = await http.request<T>({
      url: path,
      method: options.method ?? "GET",
      data: options.body,
      params: options.params,
      headers: options.headers,
    });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const message = (error.response?.data as { message?: string } | undefined)?.message;
      throw new Error(message ?? "Не удалось выполнить запрос");
    }
    throw error;
  }
}
