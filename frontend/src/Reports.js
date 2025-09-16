// frontend/src/Reports.js
import React from "react";
import api from "./services/api";

function Reports() {
  const exportFile = (type) => {
    api.exportReport(type).then(() => alert(`${type} exporté`));
  };

  return (
    <div>
      <h2>Rapports Hebdomadaires</h2>
      <button onClick={() => exportFile("pdf")}>Exporter PDF</button>
      <button onClick={() => exportFile("excel")}>Exporter Excel</button>
    </div>
  );
}

export default Reports;
