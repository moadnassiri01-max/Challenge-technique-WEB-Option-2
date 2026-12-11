"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/db";
import { createSession, deleteSession } from "@/lib/session";

export async function login(_: string | null, form: FormData) {
  const username = String(form.get("username") ?? "");
  const password = String(form.get("password") ?? "");

  const user = await getUser(username);
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return "Informations de connexion invalides";
  }
  if (user.status === "blocked") return "Ce compte a été bloqué.";

  await createSession(
    { userId: user.id, username: user.username },
    form.get("remember") === "on",
  );
  redirect("/");
}

export async function logout() {
  await deleteSession();
  redirect("/login");
}
