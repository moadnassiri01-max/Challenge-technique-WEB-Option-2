import bcrypt from "bcryptjs";
import { beforeAll, beforeEach, expect, it, vi } from "vitest";
import { login } from "@/lib/auth";
import { db } from "@/lib/db";
import { readSession } from "@/lib/session";

const jar = vi.hoisted(
  () => new Map<string, { value: string; maxAge?: number }>(),
);

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => jar.get(name),
    set: (name: string, value: string, options: { maxAge?: number }) =>
      jar.set(name, { value, maxAge: options.maxAge }),
    delete: (name: string) => jar.delete(name),
  }),
}));

vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`redirect ${url}`);
  },
}));

function form(fields: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

beforeAll(async () => {
  const passwordHash = await bcrypt.hash("secret", 4);
  await db.put("user:alice", {
    id: "1",
    username: "alice",
    passwordHash,
    status: "active",
  });
  await db.put("user:bob", {
    id: "2",
    username: "bob",
    passwordHash,
    status: "blocked",
  });
});

beforeEach(() => jar.clear());

it("signs in with a session cookie", async () => {
  await expect(
    login(null, form({ username: "alice", password: "secret" })),
  ).rejects.toThrow("redirect /");

  const cookie = jar.get("session");
  expect(cookie?.maxAge).toBeUndefined();
  expect(await readSession(cookie?.value)).toEqual({
    userId: "1",
    username: "alice",
  });
});

it("keeps the cookie for 30 days with remember", async () => {
  await expect(
    login(
      null,
      form({ username: "alice", password: "secret", remember: "on" }),
    ),
  ).rejects.toThrow("redirect /");

  expect(jar.get("session")?.maxAge).toBe(60 * 60 * 24 * 30);
});

it("rejects a wrong password", async () => {
  expect(await login(null, form({ username: "alice", password: "nope" }))).toBe(
    "Informations de connexion invalides",
  );
  expect(jar.size).toBe(0);
});

it("rejects an unknown user", async () => {
  expect(await login(null, form({ username: "eve", password: "secret" }))).toBe(
    "Informations de connexion invalides",
  );
});

it("refuses a blocked user", async () => {
  expect(await login(null, form({ username: "bob", password: "secret" }))).toBe(
    "Ce compte a été bloqué.",
  );
  expect(jar.size).toBe(0);
});

it("does not reveal a blocked account without the right password", async () => {
  expect(await login(null, form({ username: "bob", password: "nope" }))).toBe(
    "Informations de connexion invalides",
  );
});

it("rejects a tampered token", async () => {
  expect(await readSession("not-a-jwt")).toBeNull();
});
