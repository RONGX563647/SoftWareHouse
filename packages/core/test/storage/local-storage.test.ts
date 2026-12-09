import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { LocalStorageAdapter } from "../../src/storage/local-storage";

describe("LocalStorageAdapter", () => {
  it("stores, reads and deletes files", async () => {
    const root = await mkdtemp(path.join(tmpdir(), "softfactory-storage-"));
    const storage = new LocalStorageAdapter(root);

    try {
      await storage.put("a/b.txt", Buffer.from("hello"));
      expect((await storage.get("a/b.txt")).toString()).toBe("hello");

      await storage.delete("a/b.txt");
      await expect(storage.get("a/b.txt")).rejects.toThrow();
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it("rejects path traversal", async () => {
    const storage = new LocalStorageAdapter(path.join(tmpdir(), "softfactory-storage-safe"));
    await expect(storage.put("../escape.txt", Buffer.from("x"))).rejects.toThrow(
      "Invalid storage key",
    );
  });
});
