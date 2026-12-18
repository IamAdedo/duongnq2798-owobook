// Runs the app with the in-memory book and the scripted model: no keys, no database.
import { spawn } from "node:child_process";
const port = process.argv[2] ?? "3100";
const env = { ...process.env, OWOBOOK_MEMORY: "1", OWOBOOK_FAKE_MODEL: "1", DEMO_COOKIE_SECRET: process.env.DEMO_COOKIE_SECRET ?? "local-dev-only-secret-0123456789" };
const cmd = process.argv[3] === "start" ? ["next", "start", "-p", port] : ["next", "dev", "-p", port];
spawn("npx", cmd, { env, stdio: "inherit", shell: true });
