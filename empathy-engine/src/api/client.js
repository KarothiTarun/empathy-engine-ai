import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
});

export async function generateAudio(payload) {
  const response = await apiClient.post("/api/generate-audio", payload);
  return response.data;
}
