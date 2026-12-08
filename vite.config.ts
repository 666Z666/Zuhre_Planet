import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

const vendorChunkByPackage: Record<string, string> = {
  react: "react-vendor",
  "react-dom": "react-vendor",
  wouter: "router-vendor",
  "@tanstack/react-query": "query-vendor",
  "@radix-ui/react-dialog": "ui-vendor",
  "@radix-ui/react-dropdown-menu": "ui-vendor",
  "@radix-ui/react-label": "ui-vendor",
  "@radix-ui/react-select": "ui-vendor",
  "@radix-ui/react-separator": "ui-vendor",
  "@radix-ui/react-slider": "ui-vendor",
  "@radix-ui/react-switch": "ui-vendor",
  "@radix-ui/react-tabs": "ui-vendor",
  "@radix-ui/react-toast": "ui-vendor",
  "@radix-ui/react-tooltip": "ui-vendor",
  "@radix-ui/react-slot": "ui-vendor",
  "@radix-ui/react-checkbox": "ui-vendor",
  "framer-motion": "motion-vendor",
  swiper: "motion-vendor",
  three: "three-vendor",
  "@react-three/fiber": "r3f-fiber",
  "@react-three/drei": "r3f-drei",
  "@react-three/postprocessing": "r3f-effects",
  "three-stdlib": "three-stdlib",
  postprocessing: "postprocessing",
  zod: "form-vendor",
  "date-fns": "utils-vendor",
  clsx: "utils-vendor",
  "class-variance-authority": "utils-vendor",
  "tailwind-merge": "utils-vendor",
};

function getVendorChunk(id: string): string | undefined {
  const normalizedId = id.replace(/\\/g, "/");
  const modulePath = normalizedId.split("/node_modules/").pop();
  if (!modulePath) return undefined;

  const [firstSegment, secondSegment] = modulePath.split("/");
  const packageName = firstSegment.startsWith("@") && secondSegment
    ? `${firstSegment}/${secondSegment}`
    : firstSegment;

  return vendorChunkByPackage[packageName];
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@/_core": path.resolve(__dirname, "./src/_core"),
    },
  },
  server: {
    port: 5173,
    host: '127.0.0.1',
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
        ws: true,
      },
    },
    watch: {
      usePolling: true,
      interval: 1000,
    },
    hmr: {
      port: 5173,
    },
  },
  build: {
    outDir: "dist",
    // Production'da kaynak kod haritaları yayınlanmaz (kaynak kod sızıntısı); gerekirse VITE_SOURCEMAP=true
    sourcemap: process.env.VITE_SOURCEMAP === "true",
    rollupOptions: {
      external: ["@mediapipe/tasks-vision"], // MediaPipe derleme dışı bırakıldı
      output: {
        // ID bazlı eşleme yalnızca kullanılan paketler için chunk oluşturur;
        // 3D paketleri BackgroundScene'den yalnızca açık opt-in ile istenir.
        manualChunks: getVendorChunk,
      },
    },
    chunkSizeWarningLimit: 600,
  },
});
