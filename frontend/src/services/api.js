import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  timeout: 12000,
  headers: { "Content-Type": "application/json" },
});

export const getStats = async () => (await api.get("/stats")).data;
export const getAirlines = async () => (await api.get("/airlines")).data;
export const getNegativeReasons = async (airline) =>
  (await api.get("/negative-reasons", { params: airline ? { airline } : {} })).data;
export const getHealth = async () => (await api.get("/health")).data;
export const analyzeTweet = async (text) => (await api.post("/predict", { text })).data;

export function getApiError(error) {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.error || "Could not reach the TweetSense API. Check that the backend is running.";
  }
  return "Something went wrong. Please try again.";
}
