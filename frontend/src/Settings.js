// frontend/src/Settings.js
import React, { useEffect, useState } from "react";
import api from "./services/api";
import { Box, Typography, TextField, Button, Alert } from "@mui/material";

export default function Settings() {
  const [settings, setSettings] = useState({});
  const [msg, setMsg] = useState("");

  useEffect(() => {
    api.getSettings().then(setSettings).catch(console.error);
  }, []);

  const handleSave = async () => {
    try {
      await api.updateSettings(settings);
      setMsg("Paramètres sauvegardés !");
    } catch (err) {
      setMsg(err.message || "Erreur sauvegarde paramètres");
    }
  };

  return (
    <Box sx={{ maxWidth: 600, mx: "auto", p: 2 }}>
      <Typography variant="h4" gutterBottom>Paramètres</Typography>
      <TextField
        label="Nom de l'application"
        fullWidth
        sx={{ mb: 2 }}
        value={settings.appName || ""}
        onChange={e => setSettings({ ...settings, appName: e.target.value })}
      />
      <TextField
        label="Autre paramètre"
        fullWidth
        sx={{ mb: 2 }}
        value={settings.other || ""}
        onChange={e => setSettings({ ...settings, other: e.target.value })}
      />
      <Button variant="contained" onClick={handleSave}>Sauvegarder</Button>
      {msg && <Alert sx={{ mt: 2 }}>{msg}</Alert>}
    </Box>
  );
}
