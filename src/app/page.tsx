import { logout } from "@/lib/auth";
import { getSession } from "@/lib/session";
import { Gallery } from "./gallery";

export default async function Home() {
  const session = await getSession();

  return (
    <main className="mx-auto max-w-6xl px-6 py-8">
      <header className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Photos</h1>
        <form action={logout} className="flex items-center gap-4">
          <span className="text-sm text-gray-600">{session?.username}</span>
          <button className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium hover:bg-gray-50">
            Log out
          </button>
        </form>
      </header>
      <section className="mt-8">
        <Gallery />
      </section>
    </main>
  );
}
