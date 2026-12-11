import { Level } from "level";

export type User = {
  id: string;
  username: string;
  passwordHash: string;
  status: "active" | "blocked";
};

const cache = globalThis as unknown as { db?: Level<string, unknown> };

// leveldb locks its folder, so dev hot reloads must reuse the same instance
export const db =
  cache.db ?? new Level<string, unknown>("data/db", { valueEncoding: "json" });

if (process.env.NODE_ENV !== "production") cache.db = db;

export async function getUser(username: string) {
  return (await db.get(`user:${username}`)) as User | undefined;
}
