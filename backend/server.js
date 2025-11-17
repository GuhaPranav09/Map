// backend/server.js
// Simple Express backend that stores locations in a JSON file.
// Endpoints:
// GET  /api/locations         -> list all locations
// POST /api/locations         -> add a location (body: { name, description, lat, lng, state? })
// PUT  /api/locations/:id     -> update a location
// DELETE /api/locations/:id   -> delete a location
// GET  /api/seed              -> optional: seed a few cities

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const fetch = require('node-fetch'); // npm i node-fetch@2
const { v4: uuidv4 } = require('uuid'); // npm i uuid
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Data file path
const DATA_DIR = path.join(__dirname, '../data');
const DATA_FILE = path.join(DATA_DIR, 'locations.json');

// ensure data dir + file exist
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2), 'utf8');

function readData() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw || '[]');
  } catch (e) {
    console.error('Failed to read data file', e);
    return [];
  }
}

function writeData(arr) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(arr, null, 2), 'utf8');
}

// Reverse geocode using Nominatim (OpenStreetMap)
async function reverseGeocode(lat, lon) {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&addressdetails=1`;
    const res = await fetch(url, { headers: { 'User-Agent': process.env.REVERSE_USER_AGENT || 'IndiaMapApp/1.0 (your-email@example.com)' } });
    if (!res.ok) {
      console.warn('Reverse geocode returned non-ok', res.status);
      return '';
    }
    const data = await res.json();
    const address = data.address || {};
    // prefer 'state', fallback to district or region
    return address.state || address.state_district || address.region || '';
  } catch (err) {
    console.warn('Reverse geocode failed', err);
    return '';
  }
}

// Helpers
function validateLatLng(lat, lng) {
  if (typeof lat !== 'number' || typeof lng !== 'number') return false;
  if (lat < -90 || lat > 90) return false;
  if (lng < -180 || lng > 180) return false;
  return true;
}

// Routes
app.get('/api/locations', (req, res) => {
  const data = readData();
  // latest first
  data.sort((a, b) => new Date(b.addedAt) - new Date(a.addedAt));
  res.json(data);
});

app.post('/api/locations', async (req, res) => {
  try {
    const { name, description, lat, lng, state } = req.body;
    if (!name) return res.status(400).json({ error: 'name is required' });

    let parsedLat = Number(lat);
    let parsedLng = Number(lng);

    if (!validateLatLng(parsedLat, parsedLng)) {
      return res.status(400).json({ error: 'invalid lat/lng' });
    }

    let finalState = state && state.trim() ? state.trim() : '';
    if (!finalState) {
      finalState = await reverseGeocode(parsedLat, parsedLng);
    }

    const item = {
      _id: uuidv4(),
      name: name.trim(),
      description: description ? String(description).trim() : '',
      lat: parsedLat,
      lng: parsedLng,
      state: finalState,
      addedAt: new Date().toISOString()
    };

    const data = readData();
    data.push(item);
    writeData(data);

    return res.status(201).json(item);
  } catch (err) {
    console.error('POST /api/locations error', err);
    return res.status(500).json({ error: 'server error' });
  }
});

app.put('/api/locations/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const { name, description, lat, lng, state } = req.body;

    const data = readData();
    const idx = data.findIndex(d => d._id === id);
    if (idx === -1) return res.status(404).json({ error: 'not found' });

    if (name) data[idx].name = String(name).trim();
    if (description !== undefined) data[idx].description = String(description).trim();

    if (lat !== undefined && lng !== undefined) {
      const parsedLat = Number(lat);
      const parsedLng = Number(lng);
      if (!validateLatLng(parsedLat, parsedLng)) {
        return res.status(400).json({ error: 'invalid lat/lng' });
      }
      data[idx].lat = parsedLat;
      data[idx].lng = parsedLng;

      // update state if not provided
      if (!state) {
        data[idx].state = await reverseGeocode(parsedLat, parsedLng);
      }
    }

    if (state) data[idx].state = String(state).trim();

    writeData(data);
    return res.json(data[idx]);
  } catch (err) {
    console.error('PUT /api/locations/:id error', err);
    return res.status(500).json({ error: 'server error' });
  }
});

app.delete('/api/locations/:id', (req, res) => {
  try {
    const id = req.params.id;
    let data = readData();
    const prevLen = data.length;
    data = data.filter(d => d._id !== id);
    if (data.length === prevLen) return res.status(404).json({ error: 'not found' });
    writeData(data);
    return res.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/locations/:id error', err);
    return res.status(500).json({ error: 'server error' });
  }
});

// Seed endpoint (optional)
app.get('/api/seed', async (req, res) => {
  try {
    const seed = [
      { name: 'New Delhi', lat: 28.6139, lng: 77.2090 },
      { name: 'Mumbai', lat: 19.0760, lng: 72.8777 },
      { name: 'Bengaluru', lat: 12.9716, lng: 77.5946 },
      { name: 'Kolkata', lat: 22.5726, lng: 88.3639 },
      { name: 'Chennai', lat: 13.0827, lng: 80.2707 }
    ];

    const data = readData();
    for (const s of seed) {
      const state = await reverseGeocode(s.lat, s.lng);
      data.push({
        _id: uuidv4(),
        name: s.name,
        description: '',
        lat: s.lat,
        lng: s.lng,
        state,
        addedAt: new Date().toISOString()
      });
    }
    writeData(data);
    return res.json({ seeded: true, count: data.length });
  } catch (err) {
    console.error('GET /api/seed error', err);
    return res.status(500).json({ error: 'server error' });
  }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Backend (JSON storage) running on http://localhost:${PORT}`);
});
