import { createApp } from "./app.js";
import { connectDatabase } from "./config/database.js";
import { env } from "./config/env.js";
import { logger } from "./config/logger.js";

await connectDatabase();

const app = createApp();
app.listen(env.port, () => {
  logger.info(`Investment research API listening on http://localhost:${env.port}`);
});
