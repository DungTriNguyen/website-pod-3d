import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import boundaries from "eslint-plugin-boundaries";

const layers = ["app", "views", "features", "shared", "i18n", "data", "content", "domain"];
/** Mỗi tầng chỉ được dùng các tầng ghi bên cạnh. */
const uses = {
  app: ["app", "views", "features", "shared", "data", "domain", "i18n"],
  views: ["views", "features", "shared", "data", "domain", "i18n"],
  features: ["features", "shared", "domain", "i18n"],
  shared: ["shared", "domain", "i18n"],
  i18n: ["i18n", "domain"],
  data: ["data", "content", "domain"],
  domain: ["domain"],
};

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["**/*.test.ts"],
    plugins: { boundaries },
    settings: {
      "boundaries/include": ["src/**/*"],
      "boundaries/elements": layers.map((type) => ({ type, pattern: `src/${type}/**` })),
    },
    rules: {
      "boundaries/dependencies": [
        "error",
        {
          default: "disallow",
          policies: Object.entries(uses).map(([from, to]) => ({
            from: { element: { type: from } },
            allow: to.map((type) => ({ to: { element: { type } } })),
          })),
        },
      ],
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            { group: ["@/features/*/*"], message: "Chỉ dùng tính năng khác qua index.ts." },
            { group: ["@/content/*"], message: "Chỉ src/data được đọc content." },
          ],
        },
      ],
      "no-restricted-syntax": [
        "error",
        {
          selector: "Literal[value=/#[0-9a-fA-F]{6}/]",
          message: "Dùng màu trong globals.css, không viết mã màu ở đây.",
        },
      ],
      // Ảnh đã nén sẵn nhiều cỡ, dùng component Picture thay cho next/image
      "@next/next/no-img-element": "off",
      // Quy tắc này dành cho thư mục pages/, khung trang của web nằm ở src/views/shell.tsx
      "@next/next/no-head-element": "off",
    },
  },
  { files: ["src/domain/product.ts"], rules: { "no-restricted-syntax": "off" } },
  { files: ["src/data/**"], rules: { "no-restricted-imports": "off" } },
  globalIgnores([".next/**", ".open-next/**", ".wrangler/**", "next-env.d.ts", "cloudflare-env.d.ts"]),
]);
