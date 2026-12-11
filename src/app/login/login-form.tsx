"use client";

import { useActionState } from "react";
import { login } from "@/lib/auth";

const input =
  "w-full rounded-lg border border-gray-300 px-3.5 py-2.5 shadow-xs outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100";

export function LoginForm() {
  const [error, action, pending] = useActionState(login, null);

  return (
    <form action={action} className="w-full max-w-sm">
      <h1 className="text-3xl font-semibold">Welcome back</h1>
      <p className="mt-3 text-gray-600">
        Welcome back! Please enter your details.
      </p>

      <div className="mt-8 space-y-5">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-gray-700">
            Username
          </span>
          <input
            name="username"
            autoComplete="username"
            placeholder="Enter your username"
            required
            className={input}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-gray-700">
            Password
          </span>
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            required
            className={input}
          />
        </label>
      </div>

      <div className="mt-6 flex items-center justify-between text-sm">
        <label className="flex items-center gap-2 text-gray-700">
          <input
            name="remember"
            type="checkbox"
            className="size-4 rounded accent-violet-600"
          />
          Remember for 30 days
        </label>
        <a href="#" className="font-semibold text-violet-700">
          Forgot password
        </a>
      </div>

      {error && (
        <p role="alert" className="mt-6 text-sm text-red-600">
          {error}
        </p>
      )}

      <button
        disabled={pending}
        className="mt-6 w-full rounded-lg bg-violet-600 px-4 py-2.5 font-semibold text-white hover:bg-violet-700 disabled:opacity-60"
      >
        {pending ? "Signing in..." : "Sign in"}
      </button>
      <button
        type="button"
        className="mt-4 flex w-full items-center justify-center gap-3 rounded-lg border border-gray-300 px-4 py-2.5 font-semibold text-gray-700 shadow-xs hover:bg-gray-50"
      >
        <GoogleIcon />
        Sign in with Google
      </button>

      <p className="mt-8 text-center text-sm text-gray-600">
        Don&apos;t have an account?{" "}
        <a href="#" className="font-semibold text-violet-700">
          Sign up
        </a>
      </p>
    </form>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
      <path
        fill="#4285F4"
        d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.8z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.7-4.9h-4v3.1A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.3 14.4a7.2 7.2 0 0 1 0-4.7V6.6h-4a12 12 0 0 0 0 10.8l4-3z"
      />
      <path
        fill="#EA4335"
        d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1C6.3 6.9 8.9 4.8 12 4.8z"
      />
    </svg>
  );
}
