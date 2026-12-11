export type Photo = {
  id: string;
  alt: string;
  color: string;
  url: string;
  author: { name: string; avatar: string; link: string };
  liked: boolean;
};

type UnsplashPhoto = {
  id: string;
  alt_description: string | null;
  color: string;
  urls: { regular: string };
  user: {
    name: string;
    links: { html: string };
    profile_image: { medium: string };
  };
};

export async function getPhotos(page: number): Promise<Omit<Photo, "liked">[]> {
  const key = process.env.UNSPLASH_ACCESS_KEY;
  if (!key) throw new Error("UNSPLASH_ACCESS_KEY is not set");

  const res = await fetch(
    `https://api.unsplash.com/photos?page=${page}&per_page=24`,
    {
      headers: { Authorization: `Client-ID ${key}`, "Accept-Version": "v1" },
      // demo keys only allow 50 requests per hour
      next: { revalidate: 3600 },
    },
  );
  if (!res.ok) throw new Error(`Unsplash responded with ${res.status}`);

  const photos: UnsplashPhoto[] = await res.json();
  return photos.map((photo) => ({
    id: photo.id,
    alt: photo.alt_description ?? "",
    color: photo.color,
    url: photo.urls.regular,
    author: {
      name: photo.user.name,
      avatar: photo.user.profile_image.medium,
      link: `${photo.user.links.html}?utm_source=photo_app&utm_medium=referral`,
    },
  }));
}
