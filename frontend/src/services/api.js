// frontend/src/services/api.js

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:8000/api"; // Toutes les routes sont sous /api

// --- Gestion du token ---
function getToken() {
  return localStorage.getItem("token");
}

function setToken(token) {
  localStorage.setItem("token", token);
}

function clearToken() {
  localStorage.removeItem("token");
}

function authHeaders() {
  return { Authorization: `Bearer ${getToken()}` };
}

// --- Définition des fonctions API ---
const Api = {
  // --- Auth & Profil ---
  login: async (email, password) => {
    const res = await fetch(`${API_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }), // email et password obligatoires
    });
    if (!res.ok) throw new Error("Échec login");
    return res.json();
  },

  register: async (email, password, firstname, lastname) => {
    const res = await fetch(`${API_URL}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, firstname, lastname }),
    });
    if (!res.ok) throw new Error("Échec inscription");
    return res.json();
  },

  getProfile: async () => {
    const res = await fetch(`${API_URL}/profile`, { headers: authHeaders() });
    if (!res.ok) throw new Error("Impossible de charger le profil");
    return res.json();
  },

  changePassword: async (oldPwd, newPwd) => {
    const form = new FormData();
    form.append("old_password", oldPwd);
    form.append("new_password", newPwd);
    const res = await fetch(`${API_URL}/profile/change-password`, {
      method: "POST",
      headers: authHeaders(),
      body: form,
    });
    if (!res.ok) throw new Error("Échec changement mot de passe");
    return res.json();
  },

  uploadPhoto: async (file, firstname, lastname, email) => {
    const form = new FormData();
    if (file) form.append("file", file);
    if (firstname) form.append("firstname", firstname);
    if (lastname) form.append("lastname", lastname);
    if (email) form.append("email", email);

    const res = await fetch(`${API_URL}/profile`, {
      method: "PUT",
      headers: authHeaders(),
      body: form,
    });
    if (!res.ok) throw new Error("Échec mise à jour profil");
    return res.json();
  },

  // --- Capteurs ---
  getSensors: async () => {
    const res = await fetch(`${API_URL}/sensors`, { headers: authHeaders() });
    return res.json();
  },

  // --- Rapports ---
  exportReportExcel: async () => {
    return fetch(`${API_URL}/reports/weekly/excel`, { headers: authHeaders() });
  },
  exportReportPdf: async () => {
    return fetch(`${API_URL}/reports/weekly/pdf`, { headers: authHeaders() });
  },

  // --- Activités ---
  getActivities: async () => {
    const res = await fetch(`${API_URL}/activities`, { headers: authHeaders() });
    return res.json();
  },

  // --- Commentaires ---
  getComments: async () => {
    const res = await fetch(`${API_URL}/comments`, { headers: authHeaders() });
    return res.json();
  },
  addComment: async (content) => {
    const res = await fetch(`${API_URL}/comments`, {
      method: "POST",
      headers: { ...authHeaders(), "Content-Type": "application/json" },
      body: JSON.stringify({ content }),
    });
    return res.json();
  },
};

// --- Exports ---
export default Api;
export { getToken as getAuthToken, setToken as setAuthToken, clearToken as clearAuthToken };
