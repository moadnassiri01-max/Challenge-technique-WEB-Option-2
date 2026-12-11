"use client";

import { useState } from "react";

export function LikeButton(props: { photoId: string; liked: boolean }) {
  const [liked, setLiked] = useState(props.liked);
  const [pending, setPending] = useState(false);

  async function toggle() {
    const next = !liked;
    setLiked(next);
    setPending(true);

    const res = await fetch(`/api/likes/${props.photoId}`, {
      method: next ? "PUT" : "DELETE",
    }).catch(() => null);

    if (!res?.ok) setLiked(!next);
    setPending(false);
  }

  return (
    <button
      onClick={toggle}
      disabled={pending}
      aria-pressed={liked}
      aria-label={liked ? "Unlike" : "Like"}
      className="rounded-full p-1 text-gray-400 transition hover:text-pink-500 aria-pressed:text-pink-500"
    >
      <svg
        viewBox="0 0 24 24"
        className={`size-5 stroke-current stroke-2 ${liked ? "fill-current" : "fill-none"}`}
        aria-hidden
      >
        <path
          strokeLinejoin="round"
          d="M12 20.5s-7.5-4.6-9.3-9.3C1.4 7.9 3.6 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.4 0 5.6 3.4 4.3 6.7-1.8 4.7-9.3 9.3-9.3 9.3z"
        />
      </svg>
    </button>
  );
}
