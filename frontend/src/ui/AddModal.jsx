import React, { useState, useEffect } from "react";

export default function AddModal({ latlng, onClose, onSave }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [lat, setLat] = useState(latlng?.lat || "");
  const [lng, setLng] = useState(latlng?.lng || "");

  useEffect(() => {
    if (latlng) {
      setLat(latlng.lat);
      setLng(latlng.lng);
    }
  }, [latlng]);

  function submit(e) {
    e.preventDefault();

    onSave({
      name,
      description,
      lat: Number(lat),
      lng: Number(lng),
    });
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <form
        onSubmit={submit}
        className="bg-gray-900 p-5 rounded-lg w-full max-w-md border border-gray-700 shadow-xl"
      >
        <h3 className="text-xl font-semibold mb-3">Add Location</h3>

        {/* Name */}
        <label className="block mt-2 text-sm font-medium">
          Name
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full mt-1 p-2 bg-gray-800 rounded border border-gray-700 focus:border-indigo-500 outline-none"
            required
          />
        </label>

        {/* Description */}
        <label className="block mt-3 text-sm font-medium">
          Description
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full mt-1 p-2 bg-gray-800 rounded border border-gray-700 focus:border-indigo-500 outline-none"
            placeholder="Optional"
          />
        </label>

        {/* Lat/Lng */}
        <div className="grid grid-cols-2 gap-3 mt-4">
          <input
            value={lat}
            onChange={(e) => setLat(e.target.value)}
            className="p-2 bg-gray-800 rounded border border-gray-700 focus:border-indigo-500 outline-none"
            placeholder="Latitude"
            required
          />
          <input
            value={lng}
            onChange={(e) => setLng(e.target.value)}
            className="p-2 bg-gray-800 rounded border border-gray-700 focus:border-indigo-500 outline-none"
            placeholder="Longitude"
            required
          />
        </div>

        {/* Buttons */}
        <div className="flex justify-end gap-3 mt-5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded border border-gray-600 hover:bg-gray-800 transition"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="px-4 py-2 rounded bg-indigo-600 hover:bg-indigo-700 transition"
          >
            Save
          </button>
        </div>
      </form>
    </div>
  );
}
