// frontend/src/Reports.js
import React from "react";
import api from "./services/api";
import { Box, Typography, Button } from "@mui/material";

export default function Reports() {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>Rapports</Typography>
      <Button variant="contained" sx={{ mr: 2 }} onClick={() => api.exportReport("pdf")}>Exporter PDF</Button>
      <Button variant="contained" onClick={() => api.exportReport("excel")}>Exporter Excel</Button>
    </Box>
  );
}
