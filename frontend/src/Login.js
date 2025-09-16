// frontend/src/Login.js
import React, { useState } from "react";
import api from "./services/api"; // ✅ correspond à l'export default de api.js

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

    try {
      if (isRegister) {
        // inscription
        await api.register(email, password, firstname, lastname);
      }

      // connexion (dans les 2 cas : inscription puis login, ou login direct)
      const res = await api.login(email, password);

      if (res?.access_token) {
        api.setAuthToken(res.access_token);
        onLoggedIn(res.access_token);
      } else {
        setError("Identifiants invalides");
      }
    } catch (err) {
      setError(err.message || "Erreur d’authentification");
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
            />
            <input
              type="text"
              placeholder="Nom"
              value={lastname}
              onChange={(e) => setLastname(e.target.value)}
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
