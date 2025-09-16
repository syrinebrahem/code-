// frontend/src/Comments.js
import React, { useEffect, useState } from "react";
import api from "./services/api";

function Comments() {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");

  useEffect(() => {
    api.getComments().then(setComments).catch(console.error);
  }, []);

  const addComment = () => {
    api.addComment(newComment).then((c) => {
      setComments([...comments, c]);
      setNewComment("");
    });
  };

  return (
    <div>
      <h2>Commentaires</h2>
      <ul>
        {comments.map((c) => (
          <li key={c.id}>
            [{new Date(c.timestamp).toLocaleString()}] {c.content}
          </li>
        ))}
      </ul>
      <textarea
        placeholder="Écrire un commentaire..."
        value={newComment}
        onChange={(e) => setNewComment(e.target.value)}
      />
      <br />
      <button onClick={addComment}>Envoyer</button>
    </div>
  );
}

export default Comments;
