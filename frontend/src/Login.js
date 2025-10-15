// frontend/src/Login.js
import React, { useState } from "react";
import api from "./services/api";

export default function Login({ onLoggedIn }) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [firstname, setFirstname] = useState("");
  const [lastname, setLastname] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (isRegister && (!firstname || !lastname)) {
      setError("Veuillez renseigner le prénom et le nom");
      return;
    }

    try {
      // INSCRIPTION si mode register
      if (isRegister) {
        await api.register(email, password, firstname, lastname);
      }

      // CONNEXION
      const res = await api.login(email, password);

      if (res?.access_token) {
        // Stockage du token et notification à App.js
        api.setAuthToken(res.access_token);
        onLoggedIn(res.access_token);
      } else {
        setError("Identifiants invalides");
      }
    } catch (err) {
      // Affiche erreur du backend ou message générique
      setError(err.response?.data?.detail || err.message || "Erreur d’authentification");
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: "auto", padding: 20 }}>
      <h2>{isRegister ? "Créer un compte" : "Se connecter"}</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}

      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Adresse email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        {isRegister && (
          <>
            <input
              type="text"
              placeholder="Prénom"
              value={firstname}
              onChange={(e) => setFirstname(e.target.value)}
              required
            />
            <input
              type="text"
              placeholder="Nom"
              value={lastname}
              onChange={(e) => setLastname(e.target.value)}
              required
            />
          </>
        )}

        <input
          type="password"
          placeholder="Mot de passe"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit" style={{ marginTop: 10 }}>
          {isRegister ? "S’inscrire & Se connecter" : "Se connecter"}
        </button>
      </form>

      <div style={{ marginTop: 10 }}>
        <label>
          <input
            type="checkbox"
            checked={isRegister}
            onChange={(e) => setIsRegister(e.target.checked)}
          />{" "}
          Je n'ai pas de compte (m’inscrire)
        </label>
      </div>
    </div>
  );
}
