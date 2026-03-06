import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./index.css";
import { ProveedorSesion } from "./context/ProveedorSesion";
import { ProveedorNotificacion } from "./context/ProveedorNotificacion";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <ProveedorNotificacion>
        <ProveedorSesion>
          <App />
        </ProveedorSesion>
      </ProveedorNotificacion>
    </BrowserRouter>
  </React.StrictMode>
);
