import axios from "axios";

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";
export const REMOTION_API_BASE =
  process.env.NEXT_PUBLIC_REMOTION_API_URL || "http://localhost:3002/api/";

export const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
});

export const remotionApiClient = axios.create({
  baseURL: REMOTION_API_BASE,
  withCredentials: true,
});

export const mediaApiClient = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: {
    "Content-Type": "multipart/form-data",
  },
});
