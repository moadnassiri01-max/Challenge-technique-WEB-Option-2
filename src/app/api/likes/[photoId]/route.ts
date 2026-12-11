import { setLike } from "@/lib/db";
import { getSession } from "@/lib/session";

async function handle(
  ctx: RouteContext<"/api/likes/[photoId]">,
  liked: boolean,
) {
  const session = await getSession();
  if (!session) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { photoId } = await ctx.params;
  if (!/^[\w-]+$/.test(photoId)) {
    return Response.json({ error: "Invalid photo id" }, { status: 400 });
  }

  await setLike(session.userId, photoId, liked);
  return new Response(null, { status: 204 });
}

export function PUT(_: Request, ctx: RouteContext<"/api/likes/[photoId]">) {
  return handle(ctx, true);
}

export function DELETE(_: Request, ctx: RouteContext<"/api/likes/[photoId]">) {
  return handle(ctx, false);
}
