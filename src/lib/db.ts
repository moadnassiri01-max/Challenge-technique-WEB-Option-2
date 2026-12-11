import { Level } from "level";

export type User = {
  id: string;
  username: string;
  passwordHash: string;
  status: "active" | "blocked";
};

const cache = globalThis as unknown as { db?: Level<string, unknown> };

// leveldb locks its folder, and next loads this module once per bundle and per hot reload
export const db = (cache.db ??= new Level<string, unknown>(
  process.env.DB_PATH ?? "data/db",
  { valueEncoding: "json" },
));

export async function getUser(username: string) {
  return (await db.get(`user:${username}`)) as User | undefined;
}

const likeKey = (userId: string, photoId: string) =>
  `like:${userId}:${photoId}`;

export async function getLikedIds(userId: string, photoIds: string[]) {
  const likes = await db.getMany(photoIds.map((id) => likeKey(userId, id)));
  return new Set(photoIds.filter((_, i) => likes[i] !== undefined));
}

export async function setLike(userId: string, photoId: string, liked: boolean) {
  if (liked) await db.put(likeKey(userId, photoId), new Date().toISOString());
  else await db.del(likeKey(userId, photoId));
}
