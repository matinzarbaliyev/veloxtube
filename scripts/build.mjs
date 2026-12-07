import { build, context } from "esbuild";
import { spawn } from "node:child_process";
import { copyFile, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { basename, dirname, join } from "node:path";

const watch = process.argv.includes("--watch");

const entryPoints = (await readdir("src", { recursive: true }))
  .filter(
    (file) =>
      basename(file) === "index.ts" ||
      (file.endsWith(".css") && file !== "popup/styles.css"),
  )
  .map((file) => join("src", file));

if (!watch) {
  const entries = await readdir("dist").catch(() => []);
  await Promise.all(
    entries
      .filter((entry) => entry !== "chrome")
      .map((entry) => rm(join("dist", entry), { recursive: true, force: true })),
  );
}

const manifest = JSON.parse(await readFile("src/manifest.json", "utf8"));

for (const key of Object.keys(manifest)) {
  if (key.startsWith("chromium:")) {
    delete manifest[key];
  }
}

await mkdir("dist", { recursive: true });
await writeFile("dist/manifest.json", `${JSON.stringify(manifest, null, 2)}\n`);

const assetFiles = (await readdir("src", { recursive: true })).filter(
  (file) => file.endsWith(".html") || file.endsWith(".svg"),
);

await Promise.all(
  assetFiles.map(async (file) => {
    const target = join("dist", file);
    await mkdir(dirname(target), { recursive: true });
    await copyFile(join("src", file), target);
  }),
);

const options = {
  entryPoints,
  outdir: "dist",
  outbase: "src",
  bundle: true,
  splitting: false,
  treeShaking: true,
  minify: !watch,
  sourcemap: watch ? "inline" : false,
  target: "firefox142",
  format: "iife",
  charset: "utf8",
  drop: watch ? [] : ["console", "debugger"],
  legalComments: "none",
  logLevel: "info",
};

if (watch) {
  const ctx = await context(options);
  await ctx.watch();
} else {
  await build(options);
}

const tailwind = spawn(
  "node_modules/.bin/tailwindcss",
  [
    "--input=src/popup/styles.css",
    "--output=dist/popup/styles.css",
    ...(watch ? ["--watch=always"] : ["--minify"]),
  ],
  { stdio: "inherit" },
);

await new Promise((resolve, reject) => {
  tailwind.once("error", reject);
  tailwind.once("exit", (code) => {
    if (code === 0) {
      resolve();
      return;
    }

    reject(new Error(`Tailwind CLI exited with code ${code}`));
  });
});
