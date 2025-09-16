// frontend/src/Map.js
import React, { useEffect, useState } from "react";
import api from "./services/api";

function Map() {
  const [sensors, setSensors] = useState([]);

  useEffect(() => {
    api.getSensors().then(setSensors).catch(console.error);
  }, []);

  return (
    <div>
      <h2>Mini-map des capteurs</h2>
      <div style={{ border: "1px solid black", height: "300px", width: "500px" }}>
        {sensors.map((s) => (
          <p key={s.id}>
            📍 {s.name} – {s.location} ({s.online ? "🟢" : "🔴"})
          </p>
        ))}
      </div>
    </div>
  );
}

export default Map;
