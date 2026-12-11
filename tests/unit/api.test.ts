import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DELETE, PUT } from "@/app/api/likes/[photoId]/route";
import { GET } from "@/app/api/photos/route";
import { getLikedIds, setLike } from "@/lib/db";
import { getSession } from "@/lib/session";

vi.mock("@/lib/session", () => ({ getSession: vi.fn() }));

const session = vi.mocked(getSession);
const request = new Request("http://localhost");
const ctx = (photoId: string) => ({ params: Promise.resolve({ photoId }) });

function unsplashPhoto(id: string) {
  return {
    id,
    alt_description: null,
    color: "#000",
    urls: { regular: `https://images.unsplash.com/${id}` },
    user: {
      name: "Ann",
      links: { html: "https://unsplash.com/@ann" },
      profile_image: { medium: "https://images.unsplash.com/ann" },
    },
  };
}

afterEach(() => vi.unstubAllGlobals());

describe("likes", () => {
  it("requires a session", async () => {
    session.mockResolvedValue(null);
    expect((await PUT(request, ctx("abc"))).status).toBe(401);
  });

  it("rejects invalid photo ids", async () => {
    session.mockResolvedValue({ userId: "u1", username: "alice" });
    expect((await PUT(request, ctx("a:b"))).status).toBe(400);
  });

  it("likes and unlikes a photo", async () => {
    session.mockResolvedValue({ userId: "u1", username: "alice" });

    expect((await PUT(request, ctx("abc"))).status).toBe(204);
    expect(await getLikedIds("u1", ["abc", "xyz"])).toEqual(new Set(["abc"]));

    expect((await DELETE(request, ctx("abc"))).status).toBe(204);
    expect(await getLikedIds("u1", ["abc"])).toEqual(new Set());
  });

  it("keeps likes separate per user", async () => {
    await setLike("u1", "p1", true);
    expect(await getLikedIds("u2", ["p1"])).toEqual(new Set());
  });
});

describe("photos", () => {
  const get = (page: string) =>
    GET(new NextRequest(`http://localhost/api/photos?page=${page}`));

  it("requires a session", async () => {
    session.mockResolvedValue(null);
    expect((await get("1")).status).toBe(401);
  });

  it("returns photos with the user's likes", async () => {
    session.mockResolvedValue({ userId: "u3", username: "carol" });
    vi.stubEnv("UNSPLASH_ACCESS_KEY", "key");
    const fetch = vi.fn(async () =>
      Response.json([unsplashPhoto("one"), unsplashPhoto("two")]),
    );
    vi.stubGlobal("fetch", fetch);
    await setLike("u3", "two", true);

    const photos = await (await get("2")).json();

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining("page=2"),
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: "Client-ID key" }),
      }),
    );
    expect(
      photos.map((p: { id: string; liked: boolean }) => [p.id, p.liked]),
    ).toEqual([
      ["one", false],
      ["two", true],
    ]);
    expect(photos[0].author.name).toBe("Ann");
  });

  it("returns 502 when unsplash fails", async () => {
    session.mockResolvedValue({ userId: "u3", username: "carol" });
    vi.stubEnv("UNSPLASH_ACCESS_KEY", "key");
    vi.stubGlobal("fetch", async () => new Response("", { status: 403 }));
    vi.spyOn(console, "error").mockImplementation(() => {});

    expect((await get("1")).status).toBe(502);
  });
});
