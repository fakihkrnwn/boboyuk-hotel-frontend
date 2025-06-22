const API_BASE_URL = "http://localhost:8080/api"; // Sesuaikan dengan backend

const apiClient = async (endpoint: string, { method = "GET", body, headers = {}, auth = true }: RequestInit & { auth?: boolean } = {}) => {
  const options: RequestInit = {
    method,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    credentials: "include", // Agar cookies session dari NextAuth dikirim
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, options);

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Terjadi kesalahan pada server");
  }

  return response.json();
};

export default apiClient;
