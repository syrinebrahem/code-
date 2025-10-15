import React, { useEffect, useMemo, useState } from "react";
import api from "./services/api";
import {
  Paper,
  Grid,
  Typography,
  Card,
  CardContent,
  Chip,
  Stack
} from "@mui/material";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from "recharts";

export default function Dashboard() {
  const [series, setSeries] = useState([]); // [{ts, temperature, humidity}]
  const [usersCount, setUsersCount] = useState(0);
  const [recentUsers, setRecentUsers] = useState([]);

  // ---------- Initialisation des métriques ----------
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const sensorData = await api.getSensors();
        if (!cancelled) setSeries(sensorData.map(p => ({
          ts: new Date(p.timestamp),
          temperature: p.temperature,
          humidity: p.humidity
        })));

        const userCountRes = await api.getProfile(); // si tu as API pour count users, remplace ici
        if (!cancelled) setUsersCount(userCountRes.total_users || 0);

        const recent = await api.getProfile(); // si API pour recent users, adapte
        if (!cancelled) setRecentUsers(recent.recent_users || []);
      } catch (err) {
        console.error("Erreur initialisation Dashboard:", err);
      }
    })();

    return () => { cancelled = true; };
  }, []);

  // ---------- Polling sensor toutes les 5s ----------
  useEffect(() => {
    const id = setInterval(async () => {
      try {
        const sensorData = await api.getSensors();
        if (sensorData.length === 0) return;

        const latest = sensorData[0];
        setSeries(prev => {
          const next = [...prev, {
            ts: new Date(latest.timestamp),
            temperature: latest.temperature,
            humidity: latest.humidity
          }];
          return next.slice(-50); // garder 50 points max
        });
      } catch (err) {
        console.error("Erreur polling sensor:", err);
      }
    }, 5000);

    return () => clearInterval(id);
  }, []);

  const chartData = useMemo(() => {
    return series.map(p => ({
      time: p.ts.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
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
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>Derniers utilisateurs</Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap">
                {recentUsers.map(u => (
                  <Chip
                    key={u.id}
                    label={`${u.email} • ${new Date(u.last_login).toLocaleString()}`}
                    sx={{ mb: 1 }}
                  />
                ))}
                {!recentUsers.length && <Typography>Aucun utilisateur récent</Typography>}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Paper sx={{ p: 2, height: 380, borderRadius: 3 }}>
        <Typography variant="subtitle1" gutterBottom>Évolution des capteurs</Typography>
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
