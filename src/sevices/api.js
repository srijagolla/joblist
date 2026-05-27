import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:8000", // FastAPI
});

// Attach token automatically
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Token = token; // matches your FastAPI Header(...)
  }

  return config;
});

export default API;