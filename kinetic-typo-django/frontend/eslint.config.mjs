import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

export default tseslint.config(
  // Liquid Glass is copied verbatim from its MIT source and is not edited here
  { ignores: ["node_modules/**", "src/components/liquid-glass/**"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["src/**/*.{ts,tsx}"],
    languageOptions: { globals: { ...globals.browser, ...globals.worker } },
    plugins: { "react-hooks": reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      // CJK ranges in regexes include the ideographic space on purpose
      "no-irregular-whitespace": ["error", { skipRegExps: true }],
    },
  },
);
