import type { AuthResponse, LoginPayload, RegisterPayload } from "@/types";
import { request } from "./http";

export function register(payload: RegisterPayload) {
  return request<AuthResponse>("/auth/register", {
    method: "POST",
    body: payload,
  });
}

export function login(payload: LoginPayload) {
  return request<AuthResponse>("/auth/login", {
    method: "POST",
    body: payload,
  });
}

export function me() {
  return request<AuthResponse>("/auth/me");
}

export function logout() {
  return request<{ success: true }>("/auth/logout", { method: "POST" });
}
