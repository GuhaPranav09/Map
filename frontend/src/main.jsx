import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";

import "./index.css";

import MapView from "./pages/MapView";
import ListView from "./pages/ListView";

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-900 text-gray-100">
        <header className="p-4 flex items-center justify-between border-b border-gray-800">
          <h1 className="text-xl font-semibold">India Map</h1>
          <nav className="space-x-4">
            <Link to="/" className="hover:underline">Map</Link>
            <Link to="/list" className="hover:underline">List</Link>
          </nav>
        </header>

        <main className="p-4">
          <Routes>
            <Route path="/" element={<MapView />} />
            <Route path="/list" element={<ListView />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

createRoot(document.getElementById("root")).render(<App />);
