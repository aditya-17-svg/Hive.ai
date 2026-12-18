import { createRoot } from "react-dom/client";
import "./lib/palette";
import App from "./App.tsx";
import "./index.css";
import "./lib/i18n";

createRoot(document.getElementById("root")!).render(<App />);
