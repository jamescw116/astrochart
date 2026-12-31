// VS Code opens folders on Windows as c:\, Node says C:\. With both, vitest is loaded twice and finds no tests. So it is started from the path as the disk has it.
import { spawnSync } from "node:child_process";
import { realpathSync } from "node:fs";
import { join } from "node:path";

const root = realpathSync.native(join(import.meta.dirname, ".."));
const { status } = spawnSync(process.execPath, [join(root, "node_modules/vitest/vitest.mjs"), ...(process.argv.length > 2 ? process.argv.slice(2) : ["run"])], { cwd: root, stdio: "inherit" });
process.exit(status ?? 1);
