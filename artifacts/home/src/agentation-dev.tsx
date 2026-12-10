import React from "react";
import { createRoot } from "react-dom/client";
import { Agentation } from "agentation";

function mountAgentation() {
  if (document.getElementById("agentation-root")) return;
  const host = document.createElement("div");
  host.id = "agentation-root";
  document.body.appendChild(host);
  createRoot(host).render(React.createElement(Agentation));
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", mountAgentation, { once: true });
} else {
  mountAgentation();
}
