// functions/eslint.config.cjs
const js = require("@eslint/js");

module.exports = [
  // Kapsam dışı
  { ignores: ["node_modules/**", "lib/**"] },

  // Tüm .js dosyaları için (CommonJS)
  {
    files: ["**/*.js"],
    languageOptions: {
      ecmaVersion: 2021,
      sourceType: "script", // CJS
      globals: {
        require: "readonly",
        module: "readonly",
        exports: "readonly"
      }
    },
    rules: {
      ...js.configs.recommended.rules
    }
  }
];