import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000",
});

export function authHeaders(token: string) {
  return { Authorization: `Bearer ${token}` };
}

export default api;
