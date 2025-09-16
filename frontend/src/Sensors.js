// frontend/src/Sensors.js
import React, { useEffect, useState } from "react";
import api from "./services/api";

function Sensors() {
  const [sensors, setSensors] = useState([]);

  useEffect(() => {
    api.getSensors().then(setSensors).catch(console.error);
  }, []);

  return (
    <div>
      <h2>Capteurs</h2>
      <table>
        <thead>
          <tr>
            <th>Nom</th>
            <th>Localisation</th>
            <th>Statut</th>
          </tr>
        </thead>
        <tbody>
          {sensors.map((s) => (
            <tr key={s.id}>
              <td>{s.name}</td>
              <td>{s.location}</td>
              <td>{s.online ? "🟢 En ligne" : "🔴 Hors ligne"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Sensors;
