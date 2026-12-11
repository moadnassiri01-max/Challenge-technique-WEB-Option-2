import { NextResponse, type NextRequest } from "next/server";
import { readSession } from "@/lib/session";

export async function proxy(request: NextRequest) {
  const session = await readSession(request.cookies.get("session")?.value);
  const onLogin = request.nextUrl.pathname === "/login";

  if (!session && !onLogin) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  if (session && onLogin) {
    return NextResponse.redirect(new URL("/", request.url));
  }
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
