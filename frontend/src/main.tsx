import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { API_BASE } from "./api";
import "./styles.css";

// Free hosting sleeps when idle; start waking it as soon as the site opens.
fetch(`${API_BASE}/health`, { mode: "no-cors" }).catch(() => {});

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
