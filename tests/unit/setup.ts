import { randomUUID } from "node:crypto";
import { rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll } from "vitest";

const dir = path.join(tmpdir(), `photo-app-${randomUUID()}`);
process.env.DB_PATH = dir;

afterAll(async () => {
  const { db } = await import("@/lib/db");
  await db.close();
  await rm(dir, { recursive: true, force: true });
});
