import Image from "next/image";
import type { Photo } from "@/lib/unsplash";
import { LikeButton } from "./like-button";

export function PhotoCard({ photo }: { photo: Photo }) {
  return (
    <article>
      <div
        className="relative aspect-[4/3] overflow-hidden rounded-lg"
        style={{ backgroundColor: photo.color }}
      >
        <Image
          src={photo.url}
          alt={photo.alt}
          fill
          sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover"
        />
      </div>

      <div className="mt-3 flex items-center justify-between">
        <a
          href={photo.author.link}
          target="_blank"
          rel="noreferrer"
          className="flex min-w-0 items-center gap-2"
        >
          <Image
            src={photo.author.avatar}
            alt=""
            width={24}
            height={24}
            className="rounded-full"
          />
          <span className="truncate text-sm font-semibold">
            {photo.author.name}
          </span>
        </a>
        <LikeButton photoId={photo.id} liked={photo.liked} />
      </div>
    </article>
  );
}
