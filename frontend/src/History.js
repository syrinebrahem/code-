// frontend/src/History.js
import React, { useEffect, useState } from "react";
import api from "./services/api";
import { Box, Typography, List, ListItem, ListItemText } from "@mui/material";

export default function History() {
  const [activities, setActivities] = useState([]);

  useEffect(() => {
    api.getActivities().then(setActivities).catch(console.error);
  }, []);

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Historique</Typography>
      <List>
        {activities.map(a => (
          <ListItem key={a.id}>
            <ListItemText primary={a.action} secondary={new Date(a.timestamp).toLocaleString()} />
          </ListItem>
        ))}
      </List>
    </Box>
  );
}
