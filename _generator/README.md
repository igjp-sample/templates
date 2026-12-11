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

The platforms are `react` (Ignite UI for React), `nextjs` (Ignite UI for React on Next.js), `wc` (Ignite UI for Web Components), and `ng` (Ignite UI for Angular).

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
2. Compare the result with `<platform>/base`, and bring the changes into the base. Keep the Ignite UI parts, such as the slot lines, the `--ig-size` type, the body classes, `vite.config.ts`, and `.mcp.json`.
3. Run `node generate.ts <platform> --build`.
4. Open each template with `npm run dev` and check that it works.

## Follow a new Next.js version

The Next.js base comes from this command. It keeps the config files, `AGENTS.md`, and `eslint.config.mjs`, and drops the demo page, the demo CSS, the Google fonts, and the images in `public/`.

```bash
npx create-next-app@latest <name> --ts --app --src-dir --no-tailwind --eslint --react-compiler --import-alias "@/*" --use-npm --disable-git
```

Run it in a temporary folder, compare the result with `nextjs/base`, and bring the changes into the base. Keep the Ignite UI parts. Those are `src/app/page.tsx` (it loads `src/components/home.tsx` with `ssr: false`, because Ignite UI runs only in the browser), `src/ig-size.d.ts`, the body classes in `src/app/layout.tsx`, and `.mcp.json`.

The samples in `nextjs/overlays/*/src/components/home.tsx` are the same as the React samples in `react/overlays`. When you change a sample, change both.

## Follow a new Angular version

The Angular base does not use `"latest"` for the `@angular/*` packages and TypeScript. All `@angular/*` packages must have the same version, and Angular supports only one TypeScript minor version. So the base pins them, for example `"^22.0.0"` and `"~6.0.2"`. Change them by hand when a new major version of Angular comes out.

1. In a temporary folder, create a new project with the latest Angular CLI (`npx @angular/cli@latest new`). If you want, also create one with the latest Ignite UI CLI (`npx igniteui-cli@latest new -f angular -t igx-ts --template empty`).
2. Compare them with `ng/base`, and bring the changes into the base. `ng update` does not do this. It runs only the migrations for breaking changes, and it does not make an old project match the new `ng new` defaults.
3. Update the pinned versions in `ng/base/package.json`.
4. Run `node generate.ts ng --build`. If the sample code in an overlay does not build, fix the overlay. You can run `ng update` in one generated template to see how its migrations change the code.
5. Check each template with `npm run dev`.

## Agent skills

Each generated template ships the official Ignite UI agent skills in both `.claude/skills/` and `.agents/skills/`. They are not stored in this folder. On every run, the script downloads all skills from the latest release of the repository in `<platform>/skills.json`, with `gh skill install`. So you need the GitHub CLI, signed in, to run the script.
