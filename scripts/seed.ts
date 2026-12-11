import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import { db, getUser, type User } from "@/lib/db";

const users = [
  { username: "muser1", password: "mpassword1", status: "active" },
  { username: "muser2", password: "mpassword2", status: "active" },
  { username: "muser3", password: "mpassword3", status: "blocked" },
] as const;

async function seed() {
  for (const { username, password, status } of users) {
    const existing = await getUser(username);
    const user: User = {
      id: existing?.id ?? randomUUID(),
      username,
      passwordHash: await bcrypt.hash(password, 10),
      status,
    };
    await db.put(`user:${username}`, user);
    console.log(`seeded ${username} (${status})`);
  }
  await db.close();
}

seed();
