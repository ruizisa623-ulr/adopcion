import { apiRequest } from "./apiClient";

export const loginUser = (credentials) =>
  apiRequest("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });

export const registerClient = (clientData) =>
  apiRequest("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(clientData),
  });

export const bootstrapFirstAdmin = (adminData) =>
  apiRequest("/api/auth/bootstrap-admin", {
    method: "POST",
    body: JSON.stringify(adminData),
  });

export const getBootstrapStatus = () =>
  apiRequest("/api/auth/bootstrap-status", { method: "GET" });

export const recoverUserPassword = (email) =>
  apiRequest("/api/auth/recover-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });

export const fetchCurrentUser = () =>
  apiRequest("/api/auth/me", { method: "GET" });
