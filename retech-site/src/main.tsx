import { createRoot } from "react-dom/client";
import App from "./app/App.tsx";
import { hydrateFromServer, installContentSync } from "./app/contentSync";
import "./styles/index.css";

installContentSync();

// Pull published content before first render, but never let a slow network
// hold the page hostage: whichever finishes first wins. If hydration lands
// after the deadline it still writes localStorage for the next load.
const deadline = new Promise((resolve) => setTimeout(resolve, 1200));
Promise.race([hydrateFromServer(), deadline]).finally(() => {
  createRoot(document.getElementById("root")!).render(<App />);
  const boot = document.getElementById("boot");
  if (boot) {
    requestAnimationFrame(() => {
      boot.style.opacity = "0";
      setTimeout(() => boot.remove(), 450);
    });
  }
});
