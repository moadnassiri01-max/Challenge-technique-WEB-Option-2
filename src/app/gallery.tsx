"use client";

import { useEffect, useRef, useState } from "react";
import type { Photo } from "@/lib/unsplash";
import { PhotoCard } from "./photo-card";

type Status = "loading" | "idle" | "error" | "end";

async function fetchPhotos(page: number): Promise<Photo[]> {
  const res = await fetch(`/api/photos?page=${page}`);
  if (!res.ok) throw new Error(`Request failed with ${res.status}`);
  return res.json();
}

export function Gallery() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<Status>("loading");
  const sentinel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let ignore = false;

    fetchPhotos(page)
      .then((next) => {
        if (ignore) return;
        // unsplash can return the same photo on two pages
        setPhotos((prev) => {
          const seen = new Set(prev.map((photo) => photo.id));
          return [...prev, ...next.filter((photo) => !seen.has(photo.id))];
        });
        setStatus(next.length === 0 ? "end" : "idle");
      })
      .catch(() => {
        if (!ignore) setStatus("error");
      });

    return () => {
      ignore = true;
    };
  }, [page, attempt]);

  useEffect(() => {
    if (status !== "idle" || !sentinel.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setStatus("loading");
        setPage((p) => p + 1);
      },
      { rootMargin: "600px" },
    );
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [status]);

  function retry() {
    setStatus("loading");
    setAttempt((a) => a + 1);
  }

  return (
    <>
      <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {photos.map((photo) => (
          <PhotoCard key={photo.id} photo={photo} />
        ))}
        {status === "loading" &&
          Array.from({ length: 8 }, (_, i) => <Skeleton key={i} />)}
      </div>

      {status === "error" && (
        <div role="alert" className="mt-10 text-center">
          <p className="text-gray-600">Could not load photos.</p>
          <button
            onClick={retry}
            className="mt-3 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50"
          >
            Try again
          </button>
        </div>
      )}

      {status === "end" && (
        <p className="mt-10 text-center text-gray-500">
          You&apos;ve reached the end.
        </p>
      )}

      <div ref={sentinel} />
    </>
  );
}

function Skeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-[4/3] rounded-lg bg-gray-200" />
      <div className="mt-3 flex items-center gap-2">
        <div className="size-6 rounded-full bg-gray-200" />
        <div className="h-3 w-24 rounded bg-gray-200" />
      </div>
    </div>
  );
}
