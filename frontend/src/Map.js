// frontend/src/Map.js
import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import api from "./services/api";
import axios from "axios";

// Clé OpenWeatherMap
const WEATHER_API_KEY = "bcd47489c263314225623e61c14cd3c5"; // 🔑 remplace par ta clé OpenWeatherMap

// Icônes Leaflet personnalisées
const onlineIcon = new L.Icon({
  iconUrl: "https://maps.google.com/mapfiles/ms/icons/green-dot.png",
  iconSize: [32, 32],
  iconAnchor: [16, 32],
});

const offlineIcon = new L.Icon({
  iconUrl: "https://maps.google.com/mapfiles/ms/icons/red-dot.png",
  iconSize: [32, 32],
  iconAnchor: [16, 32],
});

// Coordonnée par défaut (Paris)
const defaultCenter = [48.8566, 2.3522];

function Map() {
  const [selectedCountry, setSelectedCountry] = useState("France");
  const [countryLocation, setCountryLocation] = useState(defaultCenter);
  const [weather, setWeather] = useState(null);
  const [sensors, setSensors] = useState([]);

  // Récupération des capteurs depuis le backend
  useEffect(() => {
    api.getSensors().then(setSensors).catch(console.error);
  }, []);

  // Récupération de la position du pays et météo
  useEffect(() => {
    const fetchCountryData = async () => {
      try {
        // Coordonnées via Nominatim (OpenStreetMap)
        const geoRes = await axios.get(
          `https://nominatim.openstreetmap.org/search`,
          {
            params: {
              q: selectedCountry,
              format: "json",
            },
          }
        );
        if (geoRes.data.length > 0) {
          const loc = geoRes.data[0];
          setCountryLocation([parseFloat(loc.lat), parseFloat(loc.lon)]);
        }

        // Météo via OpenWeatherMap
        const weatherRes = await axios.get(
          `https://api.openweathermap.org/data/2.5/weather`,
          {
            params: {
              q: selectedCountry,
              appid: WEATHER_API_KEY,
              units: "metric",
            },
          }
        );
        setWeather({
          temp: weatherRes.data.main.temp,
          humidity: weatherRes.data.main.humidity,
          description: weatherRes.data.weather[0].description,
        });
      } catch (err) {
        console.error("Erreur géolocalisation/météo:", err);
      }
    };
    fetchCountryData();
  }, [selectedCountry]);

  return (
    <div>
      <h2>Carte des capteurs & météo par pays (Leaflet)</h2>

      <label>Sélectionnez un pays :</label>
      <select
        value={selectedCountry}
        onChange={(e) => setSelectedCountry(e.target.value)}
        style={{ margin: "10px" }}
      >
        <option>France</option>
        <option>Germany</option>
        <option>USA</option>
        <option>Japan</option>
        <option>Canada</option>
      </select>

      {weather && (
        <div style={{ marginBottom: "10px" }}>
          🌡 Température: {weather.temp}°C | 💧 Humidité: {weather.humidity}% | {weather.description}
        </div>
      )}

      <MapContainer
        center={countryLocation}
        zoom={5}
        style={{ height: "500px", width: "100%" }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />

        {/* Marqueur du pays */}
        <Marker position={countryLocation}>
          <Popup>
            <h4>{selectedCountry}</h4>
            {weather && (
              <div>
                🌡 {weather.temp}°C<br />
                💧 Humidité: {weather.humidity}%<br />
                {weather.description}
              </div>
            )}
          </Popup>
        </Marker>

        {/* Marqueurs des capteurs IoT */}
        {sensors.map((sensor) => (
          <Marker
            key={sensor.id}
            position={[sensor.lat || 0, sensor.lng || 0]}
            icon={sensor.online ? onlineIcon : offlineIcon}
          >
            <Popup>
              <h4>{sensor.name}</h4>
              <p>📍 {sensor.location}</p>
              <p>Status: {sensor.online ? "En ligne 🟢" : "Hors ligne 🔴"}</p>
              <p>🌡 Temp: {sensor.temperature}°C</p>
              <p>💧 Humidité: {sensor.humidity}%</p>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}

export default Map;
