import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { APP_ERROR_MESSAGES } from "./constants/errorMessages";
import App from "./App";
import "./index.css";

const rootElement = document.getElementById("root");

if (!rootElement) {
  console.error(
    "Mount error: element with id 'root' was not found in index.html.",
  );
  const fallbackMessage = document.createElement("p");
  fallbackMessage.textContent = APP_ERROR_MESSAGES.MOUNT_FAILURE;
  fallbackMessage.style.fontFamily = "system-ui, sans-serif";
  fallbackMessage.style.padding = "2rem";
  document.body.appendChild(fallbackMessage);
} else {
  createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
