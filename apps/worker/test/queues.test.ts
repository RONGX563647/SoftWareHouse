import { describe, expect, it } from "vitest";
import { QUEUE_NAMES, type QueueName } from "../src/queues";

describe("QUEUE_NAMES", () => {
  it("is non-empty and duplicate-free", () => {
    expect(QUEUE_NAMES.length).toBeGreaterThan(0);
    expect(new Set(QUEUE_NAMES).size).toBe(QUEUE_NAMES.length);
  });

  it("uses the module.verb naming convention", () => {
    for (const name of QUEUE_NAMES) {
      expect(name).toMatch(/^[a-z]+(\.[a-z]+)+$/);
    }
  });

  it("stays in sync with the documented queue set", () => {
    expect([...QUEUE_NAMES]).toEqual([
      "knowledge.ingest",
      "ai.generate",
      "pipeline.run",
      "artifact.generate",
      "notification.send",
      "metrics.rollup",
      "webhook.process",
      "index.sync",
      "maintenance.login.prune",
    ]);
  });

  it("exposes a QueueName union matching the runtime array", () => {
    // Compile-time check: every literal is assignable to QueueName.
    const sample: QueueName = "ai.generate";
    expect(QUEUE_NAMES).toContain(sample);
  });

  it("includes the login-attempt maintenance queue", () => {
    // 该队列是 login_attempt 表唯一的清理入口；删掉会让表无限增长
    expect(QUEUE_NAMES).toContain("maintenance.login.prune");
  });
});
