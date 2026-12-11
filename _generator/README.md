# Template generator

This script generates the template folders such as `react/grid`. Do not edit those folders by hand. Edit the base or an overlay here, and run the script again.

## How it works

Each platform has one base and one overlay for each template.

- `<platform>/base/` is the smallest project with no component in it. All templates of the platform share it.
- `<platform>/overlays/<template>/` holds only what the template adds to the base.
  - Files in it are copied over the base.
  - `package.json` lists only the extra dependencies. The script merges it into the base `package.json`.
  - `_slots/<name>.*` replaces a line `// @slot:<name>` (or `<!-- @slot:<name> -->`) in a base file. If the overlay has no file for a slot, the script removes that line.

The script writes the result to `<platform>/<template>/` at the repository root. Then it runs `npm install` there to create `package-lock.json`. It keeps `node_modules` to save time.

## Versions

In the base or overlay `package.json`, the value `"latest"` means the latest version at generation time, saved with `^`. The value `"~latest"` saves it with `~`. Any other value is kept as it is.

npm picks the versions, not the script. So your npm settings, such as `min-release-age`, apply. The only exception is Ignite UI packages (`@infragistics/*`, `@igniteui/*`, and `igniteui-*`). The script always lets them skip the `min-release-age` wait. The lock files also keep the registry URL that your npm settings use for `@infragistics` packages.

## Run

The platforms are `react` (Ignite UI for React) and `wc` (Ignite UI for Web Components).

```bash
cd _generator
node generate.ts react            # all React templates
node generate.ts react grid       # only react/grid
node generate.ts wc --build       # all Web Components templates, then lint (if any) and build each one
```

Node.js 24 runs the TypeScript file directly. Run `npm install` in this folder only when you want `npm run typecheck`.

A slot line keeps its indentation. The script adds the same indentation to every line of the slot content.

## Follow a new Vite version

1. Run `npm create vite@latest` in a temporary folder. Use the `react-ts` template for `react`, and the `vanilla-ts` template for `wc`.
2. Compare the result with `<platform>/base`, and bring the changes into the base. Keep the Ignite UI parts, such as the slot lines, the `--ig-size` type, the body classes, `vite.config.ts`, `.mcp.json`, and the agent skills.
3. Run `node generate.ts <platform> --build`.
4. Open each template with `npm run dev` and check that it works.

## Update the agent skills

The base of each platform ships the official Ignite UI agent skills in both `.claude/skills/` and `.agents/skills/`. Download them with the GitHub CLI, pinned to the Ignite UI version that the templates use, and copy them into both folders.

```bash
gh skill install IgniteUI/igniteui-react --all --pin 19.11.1 --dir <temp>/skills
gh skill install IgniteUI/igniteui-webcomponents --all --pin 7.5.0 --dir <temp>/skills
```
