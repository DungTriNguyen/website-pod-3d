import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const path = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  // server-only chỉ có nghĩa trong Next.js, lúc kiểm thử thì thay bằng file rỗng
  resolve: { alias: { "server-only": path("./tests/empty.ts"), "@": path("./src") } },
  test: { include: ["tests/unit/**/*.test.ts"] },
});
