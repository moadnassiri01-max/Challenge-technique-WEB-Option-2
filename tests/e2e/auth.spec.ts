import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test.beforeEach(async ({ page }) => {
  await page.route("/api/photos*", (route) => route.fulfill({ json: [] }));
});

test("redirects to login when signed out", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL("/login");
});

test("refuses a blocked account", async ({ page }) => {
  await signIn(page, "muser3", "mpassword3");
  await expect(page.locator("form").getByRole("alert")).toHaveText(
    "Ce compte a été bloqué.",
  );
});

test("refuses invalid credentials", async ({ page }) => {
  await signIn(page, "muser1", "wrong");
  await expect(page.locator("form").getByRole("alert")).toHaveText(
    "Informations de connexion invalides",
  );
});

test("signs in and out", async ({ page }) => {
  await signIn(page, "muser1", "mpassword1");
  await expect(page).toHaveURL("/");
  await expect(page.getByText("muser1")).toBeVisible();

  await page.goto("/login");
  await expect(page).toHaveURL("/");

  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL("/login");
});

test("remember me keeps the cookie for 30 days", async ({ page }) => {
  await signIn(page, "muser2", "mpassword2", true);
  await expect(page).toHaveURL("/");

  const cookie = (await page.context().cookies()).find(
    (c) => c.name === "session",
  );
  expect(cookie?.httpOnly).toBe(true);
  const days = (cookie!.expires - Date.now() / 1000) / 86400;
  expect(Math.round(days)).toBe(30);
});
