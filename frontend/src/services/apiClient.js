const API_BASE_URL = import.meta.env.VITE_API_URL || "";

export const TOKEN_KEY = "huellas_token";
export const USER_KEY = "huellas_user";

export const apiRequest = async (endpoint, options = {}) => {
  const token = localStorage.getItem(TOKEN_KEY);

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(
        data.detail ||
          data.message ||
          `Error HTTP ${response.status} al comunicarse con el servidor.`
      );
    }
    return data;
  } catch (error) {
    console.error("API error:", error);
    if (error instanceof TypeError) {
      throw new Error(
        "No se pudo conectar con el servidor. Verifica que Frontend y Backend estén activos."
      );
    }
    throw error;
  }
};
