import { describe, expect, it } from "vitest";
import {
  LOGIN_ATTEMPT_PRUNE_BATCH,
  LOGIN_ATTEMPT_RETENTION_DAYS,
  pruneLoginAttempts,
  type LoginAttemptPruner,
} from "../src/login-attempt";

interface Row {
  id: string;
  createdAt: Date;
}

/**
 * 最小化的内存版 Pruner：只实现 pruneLoginAttempts 用到的两个方法，
 * 语义与 Prisma 对齐（findMany 按 createdAt 升序取前 N 条，deleteMany 按 id 删）。
 */
function fakePruner(rows: Row[]): LoginAttemptPruner & { deleted: string[] } {
  const store = [...rows];
  const deleted: string[] = [];

  return {
    deleted,
    loginAttempt: {
      async findMany({ where, take, orderBy }) {
        const filtered = store
          .filter((row) => row.createdAt < where.createdAt.lt)
          .sort((a, b) =>
            orderBy.createdAt === "asc"
              ? a.createdAt.getTime() - b.createdAt.getTime()
              : b.createdAt.getTime() - a.createdAt.getTime(),
          );
        return filtered.slice(0, take).map((row) => ({ id: row.id }));
      },
      async deleteMany({ where }) {
        const ids = new Set(where.id.in);
        const kept = store.filter((row) => !ids.has(row.id));
        const removed = store.length - kept.length;
        store.length = 0;
        store.push(...kept);
        deleted.push(...ids);
        return { count: removed };
      },
    },
  };
}

const NOW = new Date("2026-03-10T12:00:00Z");
const daysAgo = (days: number): Date => new Date(NOW.getTime() - days * 24 * 60 * 60 * 1000);

describe("pruneLoginAttempts", () => {
  it("deletes only rows older than the retention window", async () => {
    const pruner = fakePruner([
      { id: "old-1", createdAt: daysAgo(30) },
      { id: "old-2", createdAt: daysAgo(8) },
      { id: "edge", createdAt: daysAgo(7) }, // 恰好等于保留期，不在 < cutoff 范围内
      { id: "recent", createdAt: daysAgo(1) },
    ]);

    const count = await pruneLoginAttempts({ now: NOW, client: pruner });

    expect(count).toBe(2);
    expect(pruner.deleted.sort()).toEqual(["old-1", "old-2"]);
  });

  it("returns 0 when nothing is expired", async () => {
    const pruner = fakePruner([{ id: "recent", createdAt: daysAgo(1) }]);
    expect(await pruneLoginAttempts({ now: NOW, client: pruner })).toBe(0);
    expect(pruner.deleted).toEqual([]);
  });

  it("handles an empty table", async () => {
    const pruner = fakePruner([]);
    expect(await pruneLoginAttempts({ now: NOW, client: pruner })).toBe(0);
  });

  it("drains in batches until no expired rows remain", async () => {
    // 12 条过期 + 1 条保留，batchSize=5 → 5 + 5 + 2
    const rows: Row[] = Array.from({ length: 12 }, (_, i) => ({
      id: `old-${i}`,
      createdAt: daysAgo(10 + i),
    }));
    rows.push({ id: "keep", createdAt: daysAgo(1) });

    const pruner = fakePruner(rows);
    const count = await pruneLoginAttempts({ now: NOW, batchSize: 5, client: pruner });

    expect(count).toBe(12);
    expect(pruner.deleted).not.toContain("keep");
    expect(pruner.deleted).toHaveLength(12);
  });

  /** 回归用例：批次未取满时必须停止，否则会无限循环。 */
  it("stops when a batch is smaller than batchSize", async () => {
    const pruner = fakePruner([{ id: "old", createdAt: daysAgo(20) }]);
    const count = await pruneLoginAttempts({ now: NOW, batchSize: 100, client: pruner });
    expect(count).toBe(1);
    expect(pruner.deleted).toEqual(["old"]);
  });

  it("clamps batchSize to at least 1", async () => {
    const pruner = fakePruner([{ id: "a", createdAt: daysAgo(20) }]);
    // batchSize 0 / 负数若不夹紧会变成 take:0，导致永远取空、死循环或漏删
    expect(await pruneLoginAttempts({ now: NOW, batchSize: 0, client: pruner })).toBe(1);
  });

  it("respects a custom retention window", async () => {
    const pruner = fakePruner([
      { id: "d2", createdAt: daysAgo(2) },
      { id: "d5", createdAt: daysAgo(5) },
    ]);
    const count = await pruneLoginAttempts({ now: NOW, retentionDays: 3, client: pruner });
    expect(count).toBe(1);
    expect(pruner.deleted).toEqual(["d5"]);
  });

  it("exposes sane defaults", () => {
    expect(LOGIN_ATTEMPT_RETENTION_DAYS).toBe(7);
    expect(LOGIN_ATTEMPT_PRUNE_BATCH).toBeGreaterThan(0);
  });
});
