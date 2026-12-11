import { expect, test } from "@playwright/test";
import { photos, signIn } from "./helpers";

test("loads more photos on scroll without duplicates", async ({ page }) => {
  await page.route("/api/photos*", (route) => {
    const n = Number(new URL(route.request().url()).searchParams.get("page"));
    if (n === 1) return route.fulfill({ json: photos(1) });
    if (n === 2)
      return route.fulfill({ json: [photos(1)[0], ...photos(2, 23)] });
    return route.fulfill({ json: [] });
  });

  await signIn(page, "muser1", "mpassword1");
  const cards = page.locator("article");
  await expect(cards).toHaveCount(24);

  await page.mouse.wheel(0, 20000);
  await expect(cards).toHaveCount(47);

  await page.mouse.wheel(0, 20000);
  await expect(page.getByText("You've reached the end.")).toBeVisible();
  await expect(cards).toHaveCount(47);
});

test("shows an error and retries", async ({ page }) => {
  let calls = 0;
  await page.route("/api/photos*", (route) =>
    ++calls === 1
      ? route.fulfill({ status: 502 })
      : route.fulfill({ json: photos(1) }),
  );

  await signIn(page, "muser1", "mpassword1");
  await expect(page.getByText("Could not load photos.")).toBeVisible();

  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.locator("article")).toHaveCount(24);
});

test("likes a photo optimistically and rolls back on error", async ({
  page,
}) => {
  await page.route("/api/photos*", (route) =>
    route.fulfill({ json: photos(1, 2) }),
  );
  await signIn(page, "muser1", "mpassword1");

  const heart = (i: number) =>
    page.locator("article").nth(i).locator("button[aria-pressed]");
  const [first, second] = [heart(0), heart(1)];

  await first.click();
  await expect(first).toHaveAttribute("aria-pressed", "true");
  await expect(first).toBeEnabled();
  await expect(first).toHaveAttribute("aria-pressed", "true");

  await page.route("/api/likes/*", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    await route.fulfill({ status: 500 });
  });
  await second.click();
  await expect(second).toHaveAttribute("aria-pressed", "true");
  await expect(second).toHaveAttribute("aria-pressed", "false");
});
