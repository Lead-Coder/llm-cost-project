import parser from "@typescript-eslint/parser";
export default [{ files: ["**/*.{ts,tsx}"], languageOptions: { parser, parserOptions: { ecmaFeatures: { jsx: true } } }, rules: { "no-unused-vars": "off", "react-hooks/exhaustive-deps": "off" } }];
