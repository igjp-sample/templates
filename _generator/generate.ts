// Usage: node generate.ts <platform> [template...] [--build]
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { cp, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { extname, join, parse, relative, resolve } from "node:path";

type Deps = Record<string, string>;
type PackageJson = { scripts?: Record<string, string>; dependencies?: Deps; devDependencies?: Deps; [key: string]: unknown };

const generatorDir = import.meta.dirname;
const repoRoot = resolve(generatorDir, "..");
const slotPattern = /^\s*(?:\/\/|<!--)\s*@slot:([\w-]+)\s*(?:-->)?\s*$/;
// Ignite UI packages skip the npm min-release-age wait, even when the user's .npmrc lacks this.
const releaseAgeExcludes = ["@infragistics/*", "@igniteui/*", "igniteui-*"];
const slotTargetExtensions = new Set([".ts", ".tsx", ".js", ".jsx", ".html", ".css"]);

const run = (command: string, args: string[], cwd: string) =>
  new Promise<void>((resolvePromise, reject) => {
    const commandLine = [command, ...args].join(" ");
    // shell is needed on Windows to launch npm.cmd.
    const child = spawn(commandLine, { cwd, shell: true, stdio: "inherit" });
    child.on("error", reject);
    child.on("close", (code) => (code === 0 ? resolvePromise() : reject(new Error(`${commandLine} exited with ${code} in ${cwd}`))));
  });

const readJson = async <T>(path: string): Promise<T> => JSON.parse(await readFile(path, "utf8")) as T;

const listFiles = async (dir: string): Promise<string[]> => {
  const files: string[] = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory() && entry.name !== "node_modules") files.push(...(await listFiles(path)));
    else if (entry.isFile()) files.push(path);
  }
  return files;
};

// Splits deps into pinned ones and "latest" / "~latest" ones that npm install resolves later.
// npm, not this script, must pick the versions so that npm settings such as min-release-age apply.
const splitDeps = (deps: Deps = {}) => {
  const pinned: Deps = {};
  const latest: Record<"^" | "~", string[]> = { "^": [], "~": [] };
  for (const [name, spec] of Object.entries(deps)) {
    if (spec === "latest") latest["^"].push(`${name}@latest`);
    else if (spec === "~latest") latest["~"].push(`${name}@latest`);
    else pinned[name] = spec;
  }
  return { pinned, latest };
};

const readSlots = async (overlayDir: string) => {
  const slots = new Map<string, string>();
  const slotsDir = join(overlayDir, "_slots");
  if (!existsSync(slotsDir)) return slots;
  for (const file of await listFiles(slotsDir)) {
    slots.set(parse(file).name, (await readFile(file, "utf8")).replace(/\s+$/, ""));
  }
  return slots;
};

const fillSlots = (text: string, slots: Map<string, string>) => {
  const eol = text.includes("\r\n") ? "\r\n" : "\n";
  const lines = text.split(/\r?\n/);
  const result: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const slotName = slotPattern.exec(lines[i])?.[1];
    if (slotName === undefined) {
      result.push(lines[i]);
      continue;
    }
    const content = slots.get(slotName);
    if (content !== undefined) {
      const indent = /^\s*/.exec(lines[i])![0];
      result.push(...content.split(/\r?\n/).map((line) => (line === "" ? line : indent + line)));
      slots.delete(slotName);
    } else if (result.at(-1) === "" && lines[i + 1] === "") {
      // Drop one of the blank lines that surrounded the empty slot.
      i++;
    }
  }
  return result.join(eol);
};

const skillDirs = [".claude/skills", ".agents/skills"];

// Downloads the skills of the latest release once per run, so every generation ships the newest ones.
const downloadSkills = async (platform: string) => {
  const configPath = join(generatorDir, platform, "skills.json");
  if (!existsSync(configPath)) return undefined;
  const { repository } = await readJson<{ repository: string }>(configPath);
  const dir = await mkdtemp(join(tmpdir(), "ig-skills-"));
  await run("gh", ["skill", "install", repository, "--all", "--force", "--dir", `"${dir}"`], repoRoot);
  return dir;
};

const generate = async (platform: string, template: string, build: boolean, skillsDir: string | undefined) => {
  const platformDir = join(generatorDir, platform);
  const baseDir = join(platformDir, "base");
  const overlayDir = join(platformDir, "overlays", template);
  const outDir = join(repoRoot, platform, template);
  console.log(`\n=== ${platform}/${template}`);

  // Keep node_modules so that npm install stays fast.
  await mkdir(outDir, { recursive: true });
  for (const entry of await readdir(outDir)) {
    if (entry !== "node_modules") await rm(join(outDir, entry), { recursive: true, force: true });
  }

  const copyFromBase = (src: string) => relative(baseDir, src) !== "package.json";
  const copyFromOverlay = (src: string) => !["package.json", "_slots"].includes(relative(overlayDir, src));
  await cp(baseDir, outDir, { recursive: true, filter: copyFromBase });
  await cp(overlayDir, outDir, { recursive: true, filter: copyFromOverlay });
  if (skillsDir) for (const dir of skillDirs) await cp(skillsDir, join(outDir, dir), { recursive: true });

  const slots = await readSlots(overlayDir);
  for (const file of await listFiles(outDir)) {
    if (!slotTargetExtensions.has(extname(file))) continue;
    const text = await readFile(file, "utf8");
    if (text.split(/\r?\n/).some((line) => slotPattern.test(line))) await writeFile(file, fillSlots(text, slots));
  }
  if (slots.size > 0) throw new Error(`Unused slots in ${platform}/${template}: ${[...slots.keys()].join(", ")}`);

  const basePackage = await readJson<PackageJson>(join(baseDir, "package.json"));
  const overlayPackage = await readJson<PackageJson>(join(overlayDir, "package.json"));
  const deps = splitDeps({ ...basePackage.dependencies, ...overlayPackage.dependencies });
  const devDeps = splitDeps({ ...basePackage.devDependencies, ...overlayPackage.devDependencies });
  const packageJson: PackageJson = { ...basePackage, dependencies: deps.pinned, devDependencies: devDeps.pinned };
  await writeFile(join(outDir, "package.json"), JSON.stringify(packageJson, null, 2) + "\n");

  const npmInstall = ["install", "--no-audit", "--no-fund", ...releaseAgeExcludes.map((p) => `"--min-release-age-exclude=${p}"`)];
  await run("npm", npmInstall, outDir);
  // "^" is the default prefix; passing it would also break, because cmd.exe treats "^" as its escape character.
  const installLatest = async (specs: string[], flags: string[]) => {
    if (specs.length > 0) await run("npm", [...npmInstall, ...flags, ...specs], outDir);
  };
  await installLatest(deps.latest["^"], []);
  await installLatest(deps.latest["~"], ["--save-prefix=~"]);
  await installLatest(devDeps.latest["^"], ["--save-dev"]);
  await installLatest(devDeps.latest["~"], ["--save-dev", "--save-prefix=~"]);
  if (build) {
    if (packageJson.scripts?.lint) await run("npm", ["run", "lint"], outDir);
    await run("npm", ["run", "build"], outDir);
  }
};

const args = process.argv.slice(2);
const build = args.includes("--build");
const [platform, ...requested] = args.filter((a) => a !== "--build");
if (!platform || !existsSync(join(generatorDir, platform, "base"))) {
  console.error("Usage: node generate.ts <platform> [template...] [--build]");
  process.exit(1);
}
const templates = requested.length > 0 ? requested : await readdir(join(generatorDir, platform, "overlays"));
const skillsDir = await downloadSkills(platform);
try {
  for (const template of templates) await generate(platform, template, build, skillsDir);
} finally {
  if (skillsDir) await rm(skillsDir, { recursive: true, force: true });
}
