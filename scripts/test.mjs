import { spawn } from "node:child_process";
import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const tempDir = await mkdtemp(join(tmpdir(), "veloxtube-test-"));
const junitPath = join(tempDir, "junit.xml");
const testFiles = (await readdir("test"))
    .filter((file) => file.endsWith(".test.mjs"))
    .sort()
    .map((file) => join("test", file));

const exitCode = await new Promise((resolve, reject) => {
    const child = spawn(
        process.execPath,
        [
            "--test",
            "--test-reporter=spec",
            "--test-reporter-destination=stdout",
            "--test-reporter=junit",
            `--test-reporter-destination=${junitPath}`,
            ...testFiles,
        ],
        { stdio: "inherit" },
    );

    child.once("error", reject);
    child.once("exit", (code) => resolve(code ?? 1));
});

try {
    const junitXml = await readFile(junitPath, "utf8");
    const total = Number(junitXml.match(/<!--\s*tests\s+(\d+)\s*-->/)?.[1] ?? 0);
    const passed = Number(junitXml.match(/<!--\s*pass\s+(\d+)\s*-->/)?.[1] ?? 0);
    const failed = Number(junitXml.match(/<!--\s*fail\s+(\d+)\s*-->/)?.[1] ?? 0);
    const icon = failed === 0 && exitCode === 0 ? "✔" : "✖";

    console.log(`${icon} Tests: ${passed} passed, ${failed} failed, ${total} total`);
} catch {
    console.log(`Tests exited with code ${exitCode}`);
} finally {
    await rm(tempDir, { recursive: true, force: true });
}

process.exit(exitCode);
