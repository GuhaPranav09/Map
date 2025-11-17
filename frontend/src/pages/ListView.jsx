import React, { useEffect, useState } from "react";
import axios from "axios";

export default function ListView() {
  const [locations, setLocations] = useState([]);
  const API = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

  useEffect(() => {
    fetchLocations();
  }, []);

  async function fetchLocations() {
    const res = await axios.get(`${API}/locations`);
    setLocations(res.data);
  }

  // group by state
  const grouped = locations.reduce((acc, l) => {
    const s = l.state || "Unknown";
    acc[s] = acc[s] || [];
    acc[s].push(l);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {Object.keys(grouped)
        .sort()
        .map((state) => (
          <section key={state} className="bg-gray-800 p-4 rounded">
            <h2 className="text-lg font-semibold">
              {state}{" "}
              <span className="text-sm text-gray-400">
                ({grouped[state].length})
              </span>
            </h2>

            <div className="mt-3 grid md:grid-cols-3 gap-3">
              {grouped[state].map((loc) => (
                <div
                  key={loc._id}
                  className="p-3 border border-gray-700 rounded"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-medium">{loc.name}</h3>
                      <p className="text-sm text-gray-400">
                        {loc.description}
                      </p>
                    </div>

                    <div className="text-xs text-gray-400">
                      {loc.lat.toFixed(3)}, {loc.lng.toFixed(3)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
    </div>
  );
}
