import React from "react";
import ReactDOM from "react-dom/client";
import "leaflet/dist/leaflet.css";

import Demo from "./pages/Demo";
const App = React.lazy(() => import("./App"));
import { AppProvider } from "./context/AppContext";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {window.location.pathname.replace(/\/$/, "") === "/demo" ? <Demo/> : <React.Suspense fallback={<p className="p-8">Opening ZeroWasteX…</p>}><AppProvider>
      <App />
    </AppProvider></React.Suspense>}
  </React.StrictMode>
);
