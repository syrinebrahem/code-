// frontend/src/Profile.js
import React, { useEffect, useState } from "react";
import api from "./services/api"; // ✅ minuscule, correspond à export default api
import {
  Box,
  Typography,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Avatar,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";

export default function Profile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordMsg, setPasswordMsg] = useState("");

  const [profilePic, setProfilePic] = useState(null);
  const [firstname, setFirstname] = useState("");
  const [lastname, setLastname] = useState("");
  const [email, setEmail] = useState("");
  const [updateMsg, setUpdateMsg] = useState("");

  useEffect(() => {
    setLoading(true);
    api.getProfile()
      .then((data) => {
        setUser(data);
        setFirstname(data.firstname || "");
        setLastname(data.lastname || "");
        setEmail(data.email || "");
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handlePasswordChange = async () => {
    if (!oldPassword || !newPassword) {
      setPasswordMsg("Merci de remplir l'ancien et le nouveau mot de passe");
      return;
    }
    try {
      await api.changePassword(oldPassword, newPassword);
      setPasswordMsg("Mot de passe changé avec succès !");
      setOldPassword("");
      setNewPassword("");
    } catch (err) {
      setPasswordMsg(err.message || "Erreur lors du changement de mot de passe");
    }
  };

  const handleProfileUpdate = async () => {
    try {
      await api.uploadPhoto(profilePic, firstname, lastname, email);
      setUpdateMsg("Profil mis à jour !");
      const updatedUser = await api.getProfile();
      setUser(updatedUser);
    } catch (err) {
      setUpdateMsg(err.message || "Erreur lors de la mise à jour du profil");
    }
  };

  if (loading) return <CircularProgress />;

  if (!user) return <Alert severity="error">Impossible de charger le profil</Alert>;

  return (
    <Box sx={{ maxWidth: 600, mx: "auto", p: 2 }}>
      <Typography variant="h4" gutterBottom>
        Profil Utilisateur
      </Typography>

      <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
        <Avatar
          src={user.profile_pic || "/default-avatar.png"}
          sx={{ width: 120, height: 120, mr: 2 }}
        />
        <Box>
          <Typography variant="h6">
            {user.firstname} {user.lastname}
          </Typography>
          <Typography variant="body2">{user.email}</Typography>
          <Typography variant="caption">
            Inscrit depuis: {new Date(user.created_at).toLocaleString()}
          </Typography>
        </Box>
      </Box>

      {/* Infos personnelles */}
      <Accordion>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography>Modifier mes informations</Typography>
        </AccordionSummary>
        <AccordionDetails>
          <TextField
            label="Prénom"
            fullWidth
            value={firstname}
            onChange={(e) => setFirstname(e.target.value)}
            sx={{ mb: 1 }}
          />
          <TextField
            label="Nom"
            fullWidth
            value={lastname}
            onChange={(e) => setLastname(e.target.value)}
            sx={{ mb: 1 }}
          />
          <TextField
            label="Email"
            type="email"
            fullWidth
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            sx={{ mb: 2 }}
          />
          <Button variant="contained" onClick={handleProfileUpdate}>
            Mettre à jour
          </Button>
          {updateMsg && (
            <Alert severity="success" sx={{ mt: 2 }}>
              {updateMsg}
            </Alert>
          )}
        </AccordionDetails>
      </Accordion>

      {/* Changer mot de passe */}
      <Accordion sx={{ mt: 2 }}>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography>Changer mot de passe</Typography>
        </AccordionSummary>
        <AccordionDetails>
          <TextField
            label="Ancien mot de passe"
            type="password"
            fullWidth
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
            sx={{ mb: 1 }}
          />
          <TextField
            label="Nouveau mot de passe"
            type="password"
            fullWidth
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            sx={{ mb: 1 }}
          />
          <Button variant="contained" onClick={handlePasswordChange}>
            Valider
          </Button>
          {passwordMsg && (
            <Alert severity="info" sx={{ mt: 2 }}>
              {passwordMsg}
            </Alert>
          )}
        </AccordionDetails>
      </Accordion>

      {/* Changer photo */}
      <Accordion sx={{ mt: 2 }}>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography>Changer photo de profil</Typography>
        </AccordionSummary>
        <AccordionDetails>
          <input
            type="file"
            onChange={(e) => setProfilePic(e.target.files[0])}
          />
          <Button
            variant="contained"
            onClick={handleProfileUpdate}
            sx={{ mt: 1 }}
          >
            Mettre à jour la photo
          </Button>
        </AccordionDetails>
      </Accordion>
    </Box>
  );
}
