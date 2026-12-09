import { PgBoss } from "pg-boss";
import pino from "pino";
import {
  PRUNE_LOGIN_ATTEMPTS_CRON,
  runPruneLoginAttempts,
} from "./jobs/prune-login-attempts";
import { QUEUE_NAMES, type QueueName } from "./queues";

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

/** 已有真实实现的队列；其余队列暂无消费者，仅占位接收。 */
const HANDLERS: Partial<Record<QueueName, () => Promise<unknown>>> = {
  "maintenance.login.prune": runPruneLoginAttempts,
};

/** 需要每日调度的队列。 */
const SCHEDULES: Array<{ queue: QueueName; cron: string }> = [
  { queue: "maintenance.login.prune", cron: PRUNE_LOGIN_ATTEMPTS_CRON },
];

async function main(): Promise<void> {
  await boss.start();

  for (const queue of QUEUE_NAMES) {
    await boss.createQueue(queue);
  }

  for (const queue of QUEUE_NAMES) {
    await boss.work(queue, async (jobs) => {
      for (const job of jobs) {
        const handler = HANDLERS[queue];
        if (!handler) {
          logger.info({ queue, jobId: job.id, name: job.name }, "job received");
          continue;
        }

        const startedAt = Date.now();
        try {
          const result = await handler();
          logger.info(
            { queue, jobId: job.id, elapsedMs: Date.now() - startedAt, result },
            "job completed",
          );
        } catch (error) {
          logger.error({ queue, jobId: job.id, error }, "job failed");
          // 抛出以让 pg-boss 记录失败并按重试策略重试
          throw error;
        }
      }
    });
  }

  for (const { queue, cron } of SCHEDULES) {
    await boss.schedule(queue, cron);
    logger.info({ queue, cron }, "schedule registered");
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
