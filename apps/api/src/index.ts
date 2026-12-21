import { createApp } from "./app.js";
import { parseEnv } from "./config/env.js";
import { createDatabase, createPool } from "./db/client.js";
import { createLogger } from "./lib/logger.js";

// Validate the environment first. A bad or missing value stops the process here, with a
// message that names each problem and never prints a value.
let env;
try {
  env = parseEnv();
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
}

const logger = createLogger(env);
const pool = createPool(env, logger);
const app = createApp({ logger, db: createDatabase(pool) });

app.listen(env.PORT, env.HOST, () => {
  logger.info(`fasdakleba-api listening on http://${env.HOST}:${env.PORT}`);
});

// A clean shutdown (close the server, then the database pool) is added with the production
// slice (roadmap 7.1), as in the owner's earlier project.
