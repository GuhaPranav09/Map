import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import axios from "axios";
import AddModal from "../ui/AddModal";

// Fix Leaflet's default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.3/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.3/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.3/dist/images/marker-shadow.png",
});

function ClickHandler({ onMapClick }) {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng);
    },
  });
  return null;
}

export default function MapView() {
  const [locations, setLocations] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [picked, setPicked] = useState(null);

  const API = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

  useEffect(() => {
    fetchLocations();
  }, []);

  async function fetchLocations() {
    const res = await axios.get(`${API}/locations`);
    setLocations(res.data);
  }

  function handleMapClick(latlng) {
    setPicked(latlng);
    setModalOpen(true);
  }

  async function handleSave(data) {
    await axios.post(`${API}/locations`, data);
    setModalOpen(false);
    setPicked(null);
    fetchLocations();
  }

  return (
    <div className="grid md:grid-cols-3 gap-4">
      {/* Map */}
      <div className="md:col-span-2 h-[70vh] rounded-lg overflow-hidden border border-gray-800">
        <MapContainer center={[22.0, 78.0]} zoom={5} style={{ height: "100%", width: "100%" }}>
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <ClickHandler onMapClick={handleMapClick} />

          {locations.map((loc) => (
            <Marker key={loc._id} position={[loc.lat, loc.lng]}>
              <Popup>
                <div className="text-sm">
                  <strong>{loc.name}</strong>
                  <p className="text-xs">{loc.description}</p>
                  <p className="mt-1 text-xs">{loc.state}</p>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {/* Sidebar */}
      <div className="md:col-span-1 space-y-4">
        <div className="p-4 rounded border border-gray-800">
          <h3 className="font-medium">Actions</h3>
          <p className="text-sm text-gray-400">
            Click anywhere on the map to add a location.
          </p>
          <button
            onClick={() => setModalOpen(true)}
            className="mt-2 px-3 py-1 rounded bg-indigo-600 hover:bg-indigo-700"
          >
            Add manually
          </button>
        </div>

        <div
          className="p-4 rounded border border-gray-800 overflow-auto"
          style={{ maxHeight: "45vh" }}
        >
          <h3 className="font-medium mb-2">Saved</h3>
          <ul className="divide-y divide-gray-800">
            {locations.map((l) => (
              <li key={l._id} className="py-2">
                <div className="text-sm">
                  <div className="flex justify-between">
                    <span>{l.name}</span>
                    <span className="text-xs text-gray-400">{l.state}</span>
                  </div>
                  <div className="text-xs text-gray-500">
                    {l.lat.toFixed(3)}, {l.lng.toFixed(3)}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {modalOpen && (
        <AddModal
          latlng={picked}
          onClose={() => {
            setModalOpen(false);
            setPicked(null);
          }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
