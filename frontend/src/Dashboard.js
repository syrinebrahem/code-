import React, { useEffect, useMemo, useState } from "react";
import api from "./services/api"; // ✅ correction minuscule
import {
  Paper, Grid, Typography, Card, CardContent, Chip, Stack
} from "@mui/material";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";

export default function Dashboard() {
  const [series, setSeries] = useState([]); // [{ts, temperature, humidity}]
  const [usersCount, setUsersCount] = useState(0);
  const [recentUsers, setRecentUsers] = useState([]);

  // Initial metrics
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const init = await api.getMetrics();
      if (!cancelled) setSeries(init.map(p => ({ ...p, ts: new Date(p.ts) })));
      const count = await api.getUsersCount();
      if (!cancelled) setUsersCount(count.users_count || 0);
      const recent = await api.getRecentUsers();
      if (!cancelled) setRecentUsers(recent);
    })();
    return () => { cancelled = true; }
  }, []);

  // Polling (toutes les 5s)
  useEffect(() => {
    const id = setInterval(async () => {
      try {
        const t = await api.getTemperature();
        const h = await api.getHumidity();
        const ts = new Date();
        setSeries(prev => {
          const next = [...prev, {
            ts, temperature: t.temperature, humidity: h.humidity
          }];
          return next.slice(-50); // gardons 50 points
        });
      } catch {}
    }, 5000);
    return () => clearInterval(id);
  }, []);

  const chartData = useMemo(() => {
    return series.map(p => ({
      time: p.ts.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit', second: '2-digit'}),
      temperature: p.temperature,
      humidity: p.humidity
    }));
  }, [series]);

  return (
    <Stack spacing={3}>
      <Typography variant="h5" fontWeight={700}>Tableau de bord</Typography>

      <Grid container spacing={2}>
        <Grid item xs={12} md={4}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary">Utilisateurs</Typography>
              <Typography variant="h4" fontWeight={800}>{usersCount}</Typography>
              <Chip label="total inscrits" sx={{ mt: 1 }} />
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={8}>
          <Card sx={{ borderRadius: 3, height: 160 }}>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>Derniers inscrits</Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap">
                {recentUsers.map(u => (
                  <Chip key={u.id} label={`${u.username} • ${new Date(u.created_at).toLocaleString()}`} sx={{ mb: 1 }} />
                ))}
                {!recentUsers.length && <Typography>Aucun utilisateur récent</Typography>}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Paper sx={{ p: 2, height: 380, borderRadius: 3 }}>
        <Typography variant="subtitle1" gutterBottom>Évolution en temps réel</Typography>
        <ResponsiveContainer width="100%" height="90%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="time" />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip />
            <Legend />
            <Line yAxisId="left" type="monotone" dataKey="temperature" name="Temp (°C)" dot={false} />
            <Line yAxisId="right" type="monotone" dataKey="humidity" name="Humidité (%)" dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </Paper>
    </Stack>
  );
}
