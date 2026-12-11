# Photos

A Next.js app to sign in, browse Unsplash photos with infinite scroll, and like them.

Next.js 16 (App Router), TypeScript, Tailwind CSS v4, LevelDB (`level`), `jose`, `bcryptjs`.

## Setup

Requires Node 22+.

```bash
npm install
cp .env.example .env.local
```

Fill in `.env.local`:

| Variable              | Description                                                                                 |
| --------------------- | ------------------------------------------------------------------------------------------- |
| `SESSION_SECRET`      | Key used to sign session JWTs. Generate one with `openssl rand -base64 32`.                 |
| `UNSPLASH_ACCESS_KEY` | Access key of an app created at [unsplash.com/developers](https://unsplash.com/developers). |
| `DB_PATH` (optional)  | LevelDB folder, `data/db` by default.                                                       |

Then seed the users and start the app:

```bash
npm run seed
npm run dev
```

Open http://localhost:3000.

| Username | Password   | Result                                |
| -------- | ---------- | ------------------------------------- |
| muser1   | mpassword1 | Signed in                             |
| muser2   | mpassword2 | Signed in                             |
| muser3   | mpassword3 | "Ce compte a été bloqué."             |
| other    | any        | "Informations de connexion invalides" |

LevelDB locks its folder (`data/db`), so stop the dev server before running `npm run seed` again.

Other scripts: `npm run lint`, `npm run format`, `npm run build`.

## Tests

```bash
npm test                          # unit tests (Vitest)
npx playwright install chromium   # once
npm run test:e2e                  # browser tests (Playwright)
```

- **Unit tests** (`tests/unit`) run the real `login` action, session and route handlers against a temporary LevelDB folder per file. Only `next/headers`, `next/navigation` and Unsplash's `fetch` are mocked. They cover each login message, the 30-day cookie, tampered tokens, likes per user, invalid ids, the `liked` flag on photos and the `502` on Unsplash errors.
- **End-to-end tests** (`tests/e2e`) build and start the app on port 3100 with its own database (`data/e2e`). `/api/photos` is mocked in the browser, so no Unsplash key is needed. They cover redirects, login errors, logout, the remember-me cookie, infinite scroll with a duplicate photo, the error and retry state, and the like rollback.

## Project structure

```
scripts/seed.ts                    seed users with bcrypt hashes
src/proxy.ts                       redirects to /login without a valid session
src/lib/db.ts                      LevelDB instance, users and likes
src/lib/session.ts                 JWT session cookie (sign, verify, delete)
src/lib/auth.ts                    login and logout server actions
src/lib/unsplash.ts                Unsplash API client (server only)
src/app/login/                     login page, form and testimonial carousel
src/app/page.tsx                   home page with header and gallery
src/app/gallery.tsx                infinite scroll grid
src/app/photo-card.tsx             photo card
src/app/like-button.tsx            optimistic like button
src/app/api/photos/route.ts        GET photos for a page, with the user's likes
src/app/api/likes/[photoId]/route.ts  PUT to like, DELETE to unlike
tests/unit/                        Vitest tests
tests/e2e/                         Playwright tests
```

## Technical choices

**Authentication**

- Login and logout are Server Actions used with `useActionState`. No API route is needed for the form, and it works before JavaScript loads.
- The password is checked before the blocked status, so the "blocked" message is only shown to someone who knows the password and cannot be used to discover accounts.
- The session is an HS256 JWT signed with `jose`, stored in an `httpOnly`, `SameSite=Lax` cookie (`Secure` in production). "Remember for 30 days" sets `maxAge` to 30 days; otherwise it is a browser session cookie. The JWT itself expires after 30 days or 1 day.
- `src/proxy.ts` (the Next 16 name for middleware) protects pages. API routes are excluded from it and check the session themselves, so they answer with a JSON `401` instead of an HTML redirect.

**Database**

- Keys follow the requested format: `user:<username>` and `like:<userId>:<photoId>`, with JSON values.
- The liked state for a page of photos is read with one `getMany` on exactly those keys, so the cost does not grow with the total number of likes.
- The `Level` instance is stored on `globalThis`, because LevelDB allows one open handle per folder and Next loads the module once per bundle and on every hot reload.
- `level` is listed in `serverExternalPackages` because its native binding cannot be bundled.
- The seed script keeps existing user ids, so re-running it does not orphan likes.

**Photos**

- The Unsplash key is only read in `src/lib/unsplash.ts`, called from a route handler, and never sent to the browser.
- Unsplash responses are cached for an hour with `fetch`'s `revalidate`, because demo keys allow 50 requests per hour. Failed responses are not cached.
- Infinite scroll uses an `IntersectionObserver` on an element below the grid, with a 600px `rootMargin` to load before the user reaches the bottom. The observer only exists while the gallery is idle, so a page can never be requested twice. Photos are deduplicated by id because Unsplash can return the same photo on two pages.
- The gallery has a loading state (skeleton cards), an error state with a retry button, and an end state.
- Photographer names link to their Unsplash profile, as the Unsplash API guidelines require.

**Likes**

- `PUT /api/likes/:id` likes and `DELETE` unlikes. Both are idempotent, so a repeated request cannot flip the state by mistake.
- The heart updates immediately and rolls back if the request fails. The button is disabled while its request is in flight, so requests for the same photo cannot arrive out of order.
- Photo ids are validated (`[\w-]+`) so a crafted id cannot write outside its key.

**Other**

- `cacheComponents` is disabled: every page depends on the signed-in user, so it would only add `Suspense` boundaries around cookie reads.
- `bcryptjs` is used instead of `bcrypt`: same algorithm and hash format, no native build step.

## What I would improve with more time

- CI: run lint, unit and end-to-end tests on every push with GitHub Actions.
- Session revocation: a JWT cannot be revoked before it expires. Storing a session id in LevelDB would allow real logout everywhere and blocking a user immediately.
- Rate limiting on login, and running bcrypt even for unknown usernames so response time does not reveal which accounts exist.
- CSRF: `SameSite=Lax` and Server Actions' origin check cover the main cases; the like routes could also check the `Origin` header.
- Render the first page of photos on the server for a faster first paint, then continue with infinite scroll.
- Like counts per photo, a "Liked" page, and redirecting to `/login` when a like request returns `401`.
- Image placeholders using Unsplash's `blur_hash`.
- A shared database for production: LevelDB is embedded and single-process, so it does not work with several server instances.
