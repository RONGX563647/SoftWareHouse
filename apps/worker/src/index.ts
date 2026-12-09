import { PgBoss } from "pg-boss";
import pino from "pino";
import { QUEUE_NAMES } from "./queues";

const logger = pino({
  name: "softfactory-worker",
  level: process.env.LOG_LEVEL ?? "info",
});

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  logger.error("DATABASE_URL is required");
  process.exit(1);
}

const boss = new PgBoss({ connectionString });
boss.on("error", (error) => logger.error({ error }, "pg-boss error"));

async function main(): Promise<void> {
  await boss.start();

  for (const queue of QUEUE_NAMES) {
    await boss.createQueue(queue);
  }

  for (const queue of QUEUE_NAMES) {
    await boss.work(queue, async (jobs) => {
      for (const job of jobs) {
        logger.info({ queue, jobId: job.id, name: job.name }, "job received");
      }
    });
  }

  logger.info({ queues: QUEUE_NAMES }, "worker started");
}

async function shutdown(signal: string): Promise<void> {
  logger.info({ signal }, "shutting down worker");
  await boss.stop();
  process.exit(0);
}

process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));

main().catch((error) => {
  logger.error({ error }, "worker failed to start");
  process.exit(1);
});
