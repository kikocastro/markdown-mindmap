import obsidianmd from "eslint-plugin-obsidianmd";
import tseslint from "typescript-eslint";

// Type-check both adapters and the shared core. Webview exceptions are scoped below.
export default tseslint.config(
  {
    ignores: [
      "main.js",
      "dist/**",
      "test/**",
      "*.config.*",
      "esbuild.config.mjs",
    ],
  },
  ...tseslint.configs.recommendedTypeChecked,
  ...obsidianmd.configs.recommended,
  {
    files: ["src/**/*.ts"],
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    // VS Code adapter: obsidian-specific DOM rules don't apply (no activeDocument
    // / createEl in a VS Code webview). ponytail: only the rules that misfire here.
    files: ["src/vscode/**/*.ts"],
    rules: {
      "obsidianmd/prefer-active-doc": "off",
      "obsidianmd/prefer-create-el": "off",
    },
  }
);
