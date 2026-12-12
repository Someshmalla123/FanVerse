import { apiRequest } from "./client.js";

export function registerRequest(payload) {
  return apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function loginRequest(payload) {
  return apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function logoutRequest() {
  return apiRequest("/auth/logout", {
    method: "POST",
  });
}

export function getMeRequest() {
  return apiRequest("/auth/me");
}
