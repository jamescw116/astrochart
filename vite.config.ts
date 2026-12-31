import { realpathSync } from "node:fs";
import { join } from "node:path";
import { defineConfig } from "vite";

const here = realpathSync.native(import.meta.dirname);

export default defineConfig({
  root: join(here, "site"),
  // GitHub Pages serves it below the name of the repository
  base: "/astrochart/",
  build: { outDir: join(here, "dist-site"), emptyOutDir: true, target: "es2022" },
});
