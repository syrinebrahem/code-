import React, { useMemo, useState } from "react";
import Login from "./Login";
import Dashboard from "./Dashboard";
import Profile from "./Profile";
import Sidebar from "./components/Sidebar";
import { Box, CssBaseline, Toolbar, IconButton } from "@mui/material";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import Brightness4Icon from "@mui/icons-material/Brightness4";
import Brightness7Icon from "@mui/icons-material/Brightness7";
import { clearAuthToken, getAuthToken, setAuthToken } from "./services/api";

export default function App() {
  const [token, setToken] = useState(getAuthToken());
  const [page, setPage] = useState("dashboard");
  const [mode, setMode] = useState("dark");

  const theme = useMemo(() => createTheme({ palette: { mode } }), [mode]);

  const handleLoggedIn = (tok) => {
    setAuthToken(tok);
    setToken(tok);
  };
  const handleLogout = () => {
    clearAuthToken();
    setToken(null);
    setPage("dashboard");
  };

  if (!token) {
    // écran de login tête haute, le theme s’applique quand même
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Login onLoggedIn={handleLoggedIn} />
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ display: "flex" }}>
        <Sidebar onNavigate={setPage} onLogout={handleLogout} />
        <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
          <Toolbar />
          <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 2 }}>
            <IconButton onClick={() => setMode(mode === "dark" ? "light" : "dark")}>
              {mode === "dark" ? <Brightness7Icon /> : <Brightness4Icon />}
            </IconButton>
          </Box>
          {page === "dashboard" && <Dashboard />}
          {page === "profile" && <Profile />}
        </Box>
      </Box>
    </ThemeProvider>
  );
}
