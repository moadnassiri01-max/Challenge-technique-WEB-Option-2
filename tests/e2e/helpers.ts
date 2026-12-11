import type { Page } from "@playwright/test";

export async function signIn(
  page: Page,
  username: string,
  password: string,
  remember = false,
) {
  await page.goto("/login");
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password").fill(password);
  if (remember) await page.getByLabel("Remember for 30 days").check();
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
}

export function photos(page: number, count = 24) {
  return Array.from({ length: count }, (_, i) => ({
    id: `p${page}-${i}`,
    alt: `photo ${page}-${i}`,
    color: "#ccc",
    url: "https://images.unsplash.com/photo-1494790108377-be9c29b29330",
    author: {
      name: `Author ${page}-${i}`,
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e",
      link: "https://unsplash.com",
    },
    liked: false,
  }));
}
