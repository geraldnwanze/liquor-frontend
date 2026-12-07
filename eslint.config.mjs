import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    ".next-e2e/**",
    "e2e/.tmp/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Service worker is generated from sw/ and runs in a worker scope with its own globals.
    "public/sw.js",
    "sw/**",
  ]),
]);

export default eslintConfig;
