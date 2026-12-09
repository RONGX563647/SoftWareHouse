export const QUEUE_NAMES = [
  "knowledge.ingest",
  "ai.generate",
  "pipeline.run",
  "artifact.generate",
  "notification.send",
  "metrics.rollup",
  "webhook.process",
  "index.sync",
] as const;

export type QueueName = (typeof QUEUE_NAMES)[number];
