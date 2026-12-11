import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export type Session = { userId: string; username: string };

if (!process.env.SESSION_SECRET) throw new Error("SESSION_SECRET is not set");

const key = new TextEncoder().encode(process.env.SESSION_SECRET);
const thirtyDays = 60 * 60 * 24 * 30;

export async function createSession(session: Session, remember: boolean) {
  const token = await new SignJWT(session)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(remember ? "30d" : "1d")
    .sign(key);

  (await cookies()).set("session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: remember ? thirtyDays : undefined,
  });
}

export async function readSession(token: string | undefined) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify<Session>(token, key, {
      algorithms: ["HS256"],
    });
    return { userId: payload.userId, username: payload.username };
  } catch {
    return null;
  }
}

export async function getSession() {
  return readSession((await cookies()).get("session")?.value);
}

export async function deleteSession() {
  (await cookies()).delete("session");
}
