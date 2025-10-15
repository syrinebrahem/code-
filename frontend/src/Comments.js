// frontend/src/Comments.js
import React, { useEffect, useState } from "react";
import api from "./services/api";
import { Box, Typography, TextField, Button, List, ListItem, ListItemText } from "@mui/material";

export default function Comments() {
  const [comments, setComments] = useState([]);
  const [content, setContent] = useState("");

  useEffect(() => {
    api.getComments().then(setComments).catch(console.error);
  }, []);

  const handleAdd = async () => {
    if (!content) return;
    try {
      await api.addComment(content);
      setComments(prev => [...prev, { id: Date.now(), content, timestamp: new Date() }]);
      setContent("");
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Commentaires</Typography>
      <Box sx={{ mb: 2 }}>
        <TextField fullWidth placeholder="Ajouter un commentaire" value={content} onChange={e => setContent(e.target.value)} />
        <Button variant="contained" sx={{ mt: 1 }} onClick={handleAdd}>Envoyer</Button>
      </Box>
      <List>
        {comments.map(c => (
          <ListItem key={c.id}>
            <ListItemText primary={c.content} secondary={new Date(c.timestamp).toLocaleString()} />
          </ListItem>
        ))}
      </List>
    </Box>
  );
}
