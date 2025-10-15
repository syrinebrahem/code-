import React, { useMemo, useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./Login";
import Dashboard from "./Dashboard";
import Profile from "./Profile";
import Settings from "./Settings";
import Sensors from "./Sensors";
import Reports from "./Reports";
import History from "./History";
import Comments from "./Comments";
import Map from "./Map";
import Sidebar from "./components/Sidebar";
import { Box, CssBaseline, Toolbar, IconButton } from "@mui/material";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import Brightness4Icon from "@mui/icons-material/Brightness4";
import Brightness7Icon from "@mui/icons-material/Brightness7";
import Api, { clearAuthToken, getAuthToken, setAuthToken } from "./services/api";

export default function App() {
  const [token, setToken] = useState(getAuthToken());
  const [mode, setMode] = useState("dark");
  const [isValid, setIsValid] = useState(null); // null = vérification en cours

  const theme = useMemo(() => createTheme({ palette: { mode } }), [mode]);

  // Vérifier le token au démarrage
  useEffect(() => {
    async function checkToken() {
      if (!token) {
        setIsValid(false);
        return;
      }
      try {
        await Api.getProfile();
        setIsValid(true);
      } catch (err) {
        clearAuthToken();
        setToken(null);
        setIsValid(false);
      }
    }
    checkToken();
  }, [token]);

  const handleLoggedIn = (tok) => {
    setAuthToken(tok);
    setToken(tok);
    setIsValid(true);
  };

  const handleLogout = async () => {
    try {
      await Api.logout?.(); // si logout n'existe pas, ignore
    } catch {}
    clearAuthToken();
    setToken(null);
    setIsValid(false);
  };

  if (isValid === null) {
    return <div>Chargement...</div>; // écran temporaire pendant vérification
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        {!token || !isValid ? (
          <Routes>
            <Route path="/login" element={<Login onLoggedIn={handleLoggedIn} />} />
            <Route path="*" element={<Navigate to="/login" />} />
          </Routes>
        ) : (
          <Box sx={{ display: "flex" }}>
            <Sidebar onLogout={handleLogout} onNavigate={(path) => window.history.pushState({}, "", path)} />
            <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
              <Toolbar />
              <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 2 }}>
                <IconButton onClick={() => setMode(mode === "dark" ? "light" : "dark")}>
                  {mode === "dark" ? <Brightness7Icon /> : <Brightness4Icon />}
                </IconButton>
              </Box>
              <Routes>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/sensors" element={<Sensors />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/history" element={<History />} />
                <Route path="/comments" element={<Comments />} />
                <Route path="/map" element={<Map />} />
                <Route path="*" element={<Navigate to="/dashboard" />} />
              </Routes>
            </Box>
          </Box>
        )}
      </Router>
    </ThemeProvider>
  );
}
