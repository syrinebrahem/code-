// frontend/src/Register.js
import React, { useState } from "react";
import api from "./services/api";

export default function Register({ onBackToLogin }) {
  const [email, setEmail] = useState("");
  const [firstname, setFirstname] = useState("");
  const [lastname, setLastname] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.register(email, password, firstname, lastname);
      setMessage("✅ Inscription réussie ! Connectez-vous maintenant.");
    } catch (err) {
      setMessage(err.message || "❌ Erreur lors de l'inscription");
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: "auto", padding: 20 }}>
      <h2>Inscription</h2>
      {message && <p>{message}</p>}

      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Adresse email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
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
        <input
          type="password"
          placeholder="Mot de passe"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit" style={{ marginTop: 10 }}>
          S'inscrire
        </button>
      </form>

      <button onClick={onBackToLogin} style={{ marginTop: 10 }}>
        Retour au login
      </button>
    </div>
  );
}
