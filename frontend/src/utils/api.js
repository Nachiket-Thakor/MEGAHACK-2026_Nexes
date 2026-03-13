// src/utils/api.js
import axios from "axios";
const BASE = process.env.REACT_APP_BACKEND_URL || "http://localhost:4000";
const api  = axios.create({ baseURL: BASE });
export const fetchStats   = ()       => api.get("/api/stats").then(r => r.data);
export const fetchRecords = (n = 50) => api.get(`/api/records?limit=${n}`).then(r => r.data.records);
export const verifyHash   = (hash)   => api.get(`/api/verify/${hash}`).then(r => r.data);
