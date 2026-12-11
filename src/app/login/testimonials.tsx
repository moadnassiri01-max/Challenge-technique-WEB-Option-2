"use client";

import Image from "next/image";
import { useState } from "react";

const testimonials = [
  {
    quote:
      "We've been using this to find inspiration for every project. It's the first tab I open in the morning.",
    name: "Sara Benali",
    role: "Lead Designer, Studio North",
    photo: "photo-1494790108377-be9c29b29330",
  },
  {
    quote:
      "Saving the photos I love takes one click. Our whole team builds moodboards with it now.",
    name: "Lucas Martin",
    role: "Art Director, Framewise",
    photo: "photo-1500648767791-00dcc994a43e",
  },
  {
    quote:
      "Fast, clean and beautiful. Exactly what a photo library should feel like.",
    name: "Nora Haddad",
    role: "Photographer, Lumen",
    photo: "photo-1438761681033-6461ffad8d80",
  },
];

export function Testimonials() {
  const [index, setIndex] = useState(0);
  const current = testimonials[index];
  const count = testimonials.length;

  return (
    <div className="relative h-full overflow-hidden rounded-3xl bg-gray-200">
      <Image
        key={current.photo}
        src={`https://images.unsplash.com/${current.photo}?w=1600&q=80`}
        alt=""
        fill
        preload
        sizes="50vw"
        className="object-cover"
      />

      <div className="absolute inset-x-6 bottom-6 rounded-2xl border border-white/30 bg-white/20 p-6 text-white backdrop-blur-md">
        <blockquote className="text-2xl leading-snug font-semibold">
          &ldquo;{current.quote}&rdquo;
        </blockquote>

        <div className="mt-6 flex items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <p className="text-2xl font-semibold">{current.name}</p>
              <Stars />
            </div>
            <p className="mt-1 font-medium">{current.role}</p>
          </div>

          <div className="flex gap-3">
            <ArrowButton
              label="Previous testimonial"
              onClick={() => setIndex((index - 1 + count) % count)}
              path="M15 18l-6-6 6-6"
            />
            <ArrowButton
              label="Next testimonial"
              onClick={() => setIndex((index + 1) % count)}
              path="M9 18l6-6-6-6"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function Stars() {
  return (
    <div className="flex gap-0.5" aria-label="5 out of 5 stars">
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} viewBox="0 0 20 20" className="size-4 fill-white">
          <path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9L10 1.5z" />
        </svg>
      ))}
    </div>
  );
}

function ArrowButton(props: {
  label: string;
  onClick: () => void;
  path: string;
}) {
  return (
    <button
      type="button"
      aria-label={props.label}
      onClick={props.onClick}
      className="flex size-12 items-center justify-center rounded-full border border-white/50 hover:bg-white/10"
    >
      <svg
        viewBox="0 0 24 24"
        className="size-5 fill-none stroke-white stroke-2"
        aria-hidden
      >
        <path d={props.path} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
