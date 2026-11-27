import { apiRequest } from "./apiClient";

// Usuarios
export const getUsers = () => apiRequest("/api/users", { method: "GET" });
export const createUser = (payload) =>
  apiRequest("/api/users", { method: "POST", body: JSON.stringify(payload) });
export const updateUser = (id, payload) =>
  apiRequest(`/api/users/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
export const toggleUserStatus = (id, activo) =>
  apiRequest(`/api/users/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ activo }),
  });
export const deleteUser = (id) =>
  apiRequest(`/api/users/${id}`, { method: "DELETE" });

// Roles y Permisos
export const getRoles = () => apiRequest("/api/roles", { method: "GET" });
export const getPermissions = () =>
  apiRequest("/api/roles/permisos", { method: "GET" });
export const createRole = (payload) =>
  apiRequest("/api/roles", { method: "POST", body: JSON.stringify(payload) });
export const updateRole = (id, payload) =>
  apiRequest(`/api/roles/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
export const toggleRoleStatus = (id, activo) =>
  apiRequest(`/api/roles/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ activo }),
  });
export const deleteRole = (id) =>
  apiRequest(`/api/roles/${id}`, { method: "DELETE" });

// Perros
export const getDogs = () => apiRequest("/api/perros", { method: "GET" });
export const createDog = (payload) =>
  apiRequest("/api/perros", { method: "POST", body: JSON.stringify(payload) });
export const updateDog = (id, payload) =>
  apiRequest(`/api/perros/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
export const toggleDogStatus = (id, activo) =>
  apiRequest(`/api/perros/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ activo }),
  });
export const deleteDog = (id) =>
  apiRequest(`/api/perros/${id}`, { method: "DELETE" });
export const uploadDogImage = (payload) =>
  apiRequest("/api/perros/upload-imagen", {
    method: "POST",
    body: JSON.stringify(payload),
  });

// Servicios
export const getServices = () =>
  apiRequest("/api/servicios", { method: "GET" });
export const createService = (payload) =>
  apiRequest("/api/servicios", {
    method: "POST",
    body: JSON.stringify(payload),
  });
export const updateService = (id, payload) =>
  apiRequest(`/api/servicios/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
export const toggleServiceStatus = (id, activo) =>
  apiRequest(`/api/servicios/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ activo }),
  });
export const deleteService = (id) =>
  apiRequest(`/api/servicios/${id}`, { method: "DELETE" });

// Solicitudes de adopción
export const getAdoptions = () =>
  apiRequest("/api/adopciones", { method: "GET" });
export const createAdoption = (payload) =>
  apiRequest("/api/adopciones", {
    method: "POST",
    body: JSON.stringify(payload),
  });
export const updateAdoption = (id, payload) =>
  apiRequest(`/api/adopciones/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
export const toggleAdoptionStatus = (id, activo) =>
  apiRequest(`/api/adopciones/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ activo }),
  });
export const deleteAdoption = (id) =>
  apiRequest(`/api/adopciones/${id}`, { method: "DELETE" });
