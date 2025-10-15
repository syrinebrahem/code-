// frontend/src/Sensors.js
import React, { useEffect, useState } from "react";
import api from "./services/api";
import { Box, Typography, Table, TableBody, TableCell, TableHead, TableRow, Chip } from "@mui/material";

export default function Sensors() {
  const [sensors, setSensors] = useState([]);

  useEffect(() => {
    api.getSensors().then(setSensors).catch(console.error);
  }, []);

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Capteurs</Typography>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Nom</TableCell>
            <TableCell>Localisation</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Température</TableCell>
            <TableCell>Humidité</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {sensors.map(s => (
            <TableRow key={s.id}>
              <TableCell>{s.name}</TableCell>
              <TableCell>{s.location}</TableCell>
              <TableCell>
                <Chip label={s.online ? "En ligne" : "Hors ligne"} color={s.online ? "success" : "error"} />
              </TableCell>
              <TableCell>{s.temperature}°C</TableCell>
              <TableCell>{s.humidity}%</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Box>
  );
}
