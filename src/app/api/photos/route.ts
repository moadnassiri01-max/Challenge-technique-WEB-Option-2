import type { NextRequest } from "next/server";
import { getLikedIds } from "@/lib/db";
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
    const photos = await getPhotos(page);
    const liked = await getLikedIds(
      session.userId,
      photos.map((photo) => photo.id),
    );
    return Response.json(
      photos.map((photo) => ({ ...photo, liked: liked.has(photo.id) })),
    );
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Could not load photos" }, { status: 502 });
  }
}
