// Starts the Laravel API for the browser tests, on its own port with its own throwaway SQLite database.
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const apiDir = resolve(process.env.E2E_API_DIR ?? resolve(here, "../../../laravel/liquor-backend"));
const database = resolve(here, ".tmp/e2e.sqlite");
const port = process.env.E2E_API_PORT ?? "8100";

if (!existsSync(resolve(apiDir, "artisan"))) {
  console.error(`No Laravel app at ${apiDir}. Set E2E_API_DIR to the backend's folder.`);
  process.exit(1);
}
mkdirSync(dirname(database), { recursive: true });
writeFileSync(database, "");

// These win over the backend's .env, so a test run never reaches the real database, mailbox or payment gateway.
const env = {
  ...process.env,
  APP_ENV: "local",
  APP_URL: `http://localhost:${port}`,
  // Where payment and email links send people: the test shop, not the everyday one.
  FRONTEND_URL: `http://localhost:${process.env.E2E_WEB_PORT ?? "3100"}`,
  DB_CONNECTION: "sqlite",
  DB_DATABASE: database,
  DB_URL: "",
  CACHE_STORE: "database",
  QUEUE_CONNECTION: "sync",
  MAIL_MAILER: "array",
  PRODUCT_IMAGES_DISK: "public",
  PAYMENTS_FAKE_GATEWAY: "true",
  PAYSTACK_SECRET_KEY: "",
  FLUTTERWAVE_SECRET_KEY: "",
  STAFF_TWO_FACTOR_REQUIRED: "true",
  PHP_CLI_SERVER_WORKERS: "4",
};
// --no-ansi: colour codes would stop the check below from matching.
const artisan = (...args) => execFileSync("php", ["artisan", ...args, "--no-ansi"], { cwd: apiDir, env, encoding: "utf8" });

// migrate:fresh empties whatever database Laravel is pointed at. A cached config would ignore the settings above, so
// ask Laravel which database it will really use and stop unless it is the throwaway one.
const configured = artisan("config:show", "database.default") + artisan("config:show", "database.connections.sqlite.database");
if (!/database\.default \.+ sqlite/.test(configured) || !configured.includes("e2e.sqlite")) {
  console.error("Refusing to run: Laravel is not pointed at the test database. Run `php artisan config:clear` in the backend.");
  process.exit(1);
}

artisan("migrate:fresh", "--seed", "--seeder=Database\\Seeders\\E2eSeeder", "--force");

const server = spawn("php", ["artisan", "serve", "--no-reload", `--port=${port}`], { cwd: apiDir, env, stdio: "inherit" });
server.on("exit", (code) => process.exit(code ?? 0));
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => server.kill(signal));
