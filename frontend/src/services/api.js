// frontend/src/services/api.js
import axios from "axios";

const API_URL = "http://localhost:8000/api"; // adapte si backend sur autre port

// ===== Gestion du token =====
export const getAuthToken = () => localStorage.getItem("token");
export const setAuthToken = (token) => localStorage.setItem("token", token);
export const clearAuthToken = () => {
  localStorage.removeItem("token");
  window.location.href = "/login"; // redirection si token invalide
};

// Crée une instance axios
const api = axios.create({
  baseURL: API_URL,
});

// Intercepteur pour inclure le token JWT automatiquement
api.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers["Authorization"] = `Bearer ${token}`;
  }
  return config;
});

// ===== Auth =====
const login = async (email, password) => {
  const res = await api.post("/login", { email, password });
  const token = res.data.access_token || res.data.token;
  if (token) setAuthToken(token);
  return res.data;
};

const register = async (email, password, firstname, lastname) => {
  const res = await api.post("/register", { email, password, firstname, lastname });
  return res.data;
};

const logout = async () => {
  clearAuthToken();
};

// ===== Profile =====
const getProfile = async () => {
  const res = await api.get("/profile");
  return res.data;
};

const uploadPhoto = async (file, firstname, lastname, email) => {
  const formData = new FormData();
  if (file) formData.append("file", file);
  if (firstname) formData.append("firstname", firstname);
  if (lastname) formData.append("lastname", lastname);
  if (email) formData.append("email", email);

  const res = await api.put("/profile", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};

const changePassword = async (oldPassword, newPassword) => {
  const res = await api.post("/profile/change-password", {
    old_password: oldPassword,
    new_password: newPassword,
  });
  return res.data;
};

// ===== Settings =====
const getSettings = async () => {
  const res = await api.get("/settings");
  return res.data;
};

const updateSettings = async (settings) => {
  const res = await api.put("/settings", settings);
  return res.data;
};

// ===== Sensors & Map =====
const getSensors = async () => {
  const res = await api.get("/sensors");
  return res.data;
};

// ===== Reports =====
const exportReport = async (type) => {
  const res = await api.get(`/reports/export/${type}`, { responseType: "blob" });

  const url = window.URL.createObjectURL(new Blob([res.data]));
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `report.${type === "pdf" ? "pdf" : "xlsx"}`);
  document.body.appendChild(link);
  link.click();
  link.remove();
};

// ===== History =====
const getActivities = async () => {
  const res = await api.get("/history");
  return res.data;
};

// ===== Comments =====
const getComments = async () => {
  const res = await api.get("/comments");
  return res.data;
};

const addComment = async (content) => {
  const res = await api.post("/comments", { content });
  return res.data;
};

// ===== Export API =====
export default {
  login,
  register,
  logout,
  getProfile,
  uploadPhoto,
  changePassword,
  getSettings,
  updateSettings,
  getSensors,
  exportReport,
  getActivities,
  getComments,
  addComment,
};
