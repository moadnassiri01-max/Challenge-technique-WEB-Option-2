import type { NextRequest } from "next/server";
import { getSession } from "@/lib/session";
import { getPhotos } from "@/lib/unsplash";

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const page = Math.max(
    1,
    Number(request.nextUrl.searchParams.get("page")) || 1,
  );

  try {
    return Response.json(await getPhotos(page));
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Could not load photos" }, { status: 502 });
  }
}
