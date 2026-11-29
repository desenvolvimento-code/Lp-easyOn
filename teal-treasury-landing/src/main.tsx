import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import Demo from "../components/teal-treasury-landing/demo"
import "./base.css"

// The untouched baseline is available locally for visual comparison only.
async function mount() {
  const Component = import.meta.env.DEV && location.pathname === "/referencia"
    ? (await import("../docs/reference/original-template")).default
    : Demo
  createRoot(document.getElementById("root")!).render(<StrictMode><Component /></StrictMode>)
}
void mount()
