// frontend/src/components/Sidebar.js
import React from "react";
import { Drawer, List, ListItem, ListItemIcon, ListItemText, Toolbar } from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import SettingsIcon from "@mui/icons-material/Settings";
import SensorsIcon from "@mui/icons-material/Sensors";
import DescriptionIcon from "@mui/icons-material/Description";
import HistoryIcon from "@mui/icons-material/History";
import CommentIcon from "@mui/icons-material/Comment";
import MapIcon from "@mui/icons-material/Map";
import ExitToAppIcon from "@mui/icons-material/ExitToApp";

function Sidebar({ onNavigate, onLogout }) {
  return (
    <Drawer
      variant="permanent"
      sx={{
        width: 240,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: 240,
          boxSizing: "border-box",
          background: "#1976d2",
          color: "#fff",
        },
      }}
    >
      <Toolbar />
      <List>
        <ListItem button onClick={() => onNavigate("dashboard")}>
          <ListItemIcon><DashboardIcon style={{ color: "white" }} /></ListItemIcon>
          <ListItemText primary="Dashboard" />
        </ListItem>

        <ListItem button onClick={() => onNavigate("profile")}>
          <ListItemIcon><AccountCircleIcon style={{ color: "white" }} /></ListItemIcon>
          <ListItemText primary="Profil" />
        </ListItem>

        <ListItem button onClick={() => onNavigate("settings")}>
          <ListItemIcon><SettingsIcon style={{ color: "white" }} /></ListItemIcon>
          <ListItemText primary="Paramètres" />
        </ListItem>

        <ListItem button onClick={() => onNavigate("sensors")}>
          <ListItemIcon><SensorsIcon style={{ color: "white" }} /></ListItemIcon>
          <ListItemText primary="Capteurs" />
        </ListItem>

        <ListItem button onClick={() => onNavigate("reports")}>
          <ListItemIcon><DescriptionIcon style={{ color: "white" }} /></ListItemIcon>
          <ListItemText primary="Rapports" />
        </ListItem>

        <ListItem button onClick={() => onNavigate("history")}>
          <ListItemIcon><HistoryIcon style={{ color: "white" }} /></ListItemIcon>
          <ListItemText primary="Historique" />
        </ListItem>

        <ListItem button onClick={() => onNavigate("comments")}>
          <ListItemIcon><CommentIcon style={{ color: "white" }} /></ListItemIcon>
          <ListItemText primary="Commentaires" />
        </ListItem>

        <ListItem button onClick={() => onNavigate("map")}>
          <ListItemIcon><MapIcon style={{ color: "white" }} /></ListItemIcon>
          <ListItemText primary="Mini-map" />
        </ListItem>

        <ListItem button onClick={onLogout}>
          <ListItemIcon><ExitToAppIcon style={{ color: "white" }} /></ListItemIcon>
          <ListItemText primary="Déconnexion" />
        </ListItem>
      </List>
    </Drawer>
  );
}

export default Sidebar;
