import { defineConfig } from "vitest/config";
import { fileURLToPath } from "url";

export default defineConfig({
    resolve: {
        alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    },
    test: {
        // Les règles du jeu (tests/) et, s'il y en a, les tests posés à côté du code.
        include: ["src/**/*.test.ts", "tests/**/*.test.js"],
        environment: "node",
    },
});
