import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/fraunces/opsz.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "./styles/tokens.css";
import "./styles/typography.css";
import "./styles/motion.css";
import "./styles/global.css";
import { MiniModeScreen } from "./screens/MiniModeScreen";

createRoot(document.getElementById("mini-root")!).render(
  <StrictMode>
    <MiniModeScreen />
  </StrictMode>
);
