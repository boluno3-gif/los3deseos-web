import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // El motor de inteligencia artificial (para quitar el fondo) trae sus propios archivos .wasm:
  // en modo desarrollo Vite no debe reempaquetarlo o no los encuentra
  optimizeDeps: { exclude: ["onnxruntime-web"] },
});
