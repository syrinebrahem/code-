// frontend/src/Settings.js
import React, { useState } from "react";

function Settings() {
  const [lang, setLang] = useState("fr");
  const [theme, setTheme] = useState("light");
  const [unit, setUnit] = useState("C");

  return (
    <div>
      <h2>Paramètres</h2>
      <label>Langue :</label>
      <select value={lang} onChange={(e) => setLang(e.target.value)}>
        <option value="fr">Français</option>
        <option value="en">English</option>
      </select>

      <br />
      <label>Thème :</label>
      <select value={theme} onChange={(e) => setTheme(e.target.value)}>
        <option value="light">Clair</option>
        <option value="dark">Sombre</option>
      </select>

      <br />
      <label>Unités :</label>
      <select value={unit} onChange={(e) => setUnit(e.target.value)}>
        <option value="C">°C</option>
        <option value="F">°F</option>
      </select>
    </div>
  );
}

export default Settings;
