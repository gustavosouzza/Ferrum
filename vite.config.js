import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// O código React fica em web/. O build gera web/dist, que o servidor Node entrega.
// Em desenvolvimento, o Vite (porta 5173) repassa as chamadas /api para a API (porta 3000).
export default defineConfig({
  root: "web",
  plugins: [react()],
  build: { outDir: "dist", emptyOutDir: true },
  server: {
    port: 5173,
    proxy: { "/api": "http://127.0.0.1:3000" }
  }
});
