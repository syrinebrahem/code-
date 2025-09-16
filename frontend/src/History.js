// frontend/src/History.js
import React, { useEffect, useState } from "react";
import api from "./services/api";

function History() {
  const [activities, setActivities] = useState([]);

  useEffect(() => {
    api.getActivities().then(setActivities).catch(console.error);
  }, []);

  return (
    <div>
      <h2>Historique des Activités</h2>
      <ul>
        {activities.map((a) => (
          <li key={a.id}>
            [{new Date(a.timestamp).toLocaleString()}] {a.action}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default History;
