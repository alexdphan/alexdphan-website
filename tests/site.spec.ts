import AxeBuilder from "@axe-core/playwright";
import { expect, test as base } from "@playwright/test";

const PROVIDERS = /cloudflarestream\.com|youtube(-nocookie)?\.com|ytimg\.com/;
const PAGES = ["/", "/about", "/contact", "/privacy"];

// Stand in for the video providers, and fail on any console or script error,
// which also catches anything the content security policy blocks.
const test = base.extend<{ providerRequests: string[] }>({
  providerRequests: [
    async ({ page }, use) => {
      const requests: string[] = [];
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      await page.route(PROVIDERS, (route) => {
        requests.push(route.request().url());
        return route.fulfill({
          contentType: "text/html",
          body: "<!doctype html><html lang=en><title>Player</title></html>",
        });
      });
      await use(requests);
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});

test("keeps the original design", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(246, 245, 242)");
  await expect(page.locator("main p").last()).toHaveCSS("font-size", "14px");
  const photo = page.getByRole("img", { name: "Alex Phan" });
  await expect(photo).toHaveCSS("width", "48px");
  await expect(photo).toHaveCSS("border-radius", "0px");
});

test("contacts video providers only after a click, and stops when closed", async ({
  page,
  providerRequests,
}) => {
  await page.goto("/");
  const rho = page.getByRole("button", { name: "Rho" });
  await rho.hover();
  await rho.focus();
  await page.waitForTimeout(300);
  expect(providerRequests).toEqual([]);

  await rho.click();
  await expect(page.locator("iframe")).toHaveAttribute("src", /cloudflarestream/);
  await rho.click();
  await expect(page.locator("iframe")).toHaveCount(0);
});

test("shows one preview at a time and switches projects", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "NYC" }).click();
  await expect(page.locator("iframe")).toHaveAttribute("src", /youtube-nocookie/);
  await page.getByRole("button", { name: "Browserbase", exact: true }).click();
  await expect(page.locator("iframe")).toHaveCount(1);
  const first = await page.locator("iframe").getAttribute("src");
  await page.getByRole("button", { name: "Brainrot Generator" }).click();
  await expect(page.locator("iframe")).not.toHaveAttribute("src", first ?? "");
  await page.keyboard.press("Escape");
  await expect(page.locator("iframe")).toHaveCount(0);
});

test("works from the keyboard and reveals contact links", async ({ page }) => {
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "reach out" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("link", { name: "Email" })).toBeVisible();
  await page.getByRole("link", { name: "Email" }).focus();
  await page.keyboard.press("Escape");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(trigger).toBeFocused();
});

test("closes even when Escape follows the click immediately", async ({ page }) => {
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "reach out" });
  await trigger.evaluate(async (button: HTMLButtonElement) => {
    button.click();
    while (button.getAttribute("aria-expanded") !== "true") await Promise.resolve();
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  });
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
});

for (const scheme of ["light", "dark"] as const) {
  test(`has no accessibility violations or sideways scroll (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    for (const path of PAGES) {
      await page.goto(path);
      if (path === "/") {
        await page.getByRole("button", { name: "Browserbase", exact: true }).click();
        await expect(page.locator("iframe")).toHaveCSS("opacity", "1");
      }
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map(({ id, nodes }) => [id, nodes.map((n) => n.target)])).toEqual([]);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth
      );
      expect(overflow).toBeLessThanOrEqual(0);
    }
  });
}

test("serves markdown to agents, real 404s and security headers", async ({ request }) => {
  const html = await request.get("/", { headers: { accept: "text/html" } });
  expect(html.headers()["content-security-policy"]).toContain("default-src 'self'");
  expect(html.headers()["vary"]).toContain("Accept");
  const markdown = await request.get("/", { headers: { accept: "text/markdown" } });
  expect(markdown.headers()["content-type"]).toContain("text/markdown");
  expect((await request.get("/nope")).status()).toBe(404);
});

test("every page describes itself to search engines and assistants", async ({ request }) => {
  const origin = "https://www.alexdphan.com";
  const seen = { titles: new Set<string>(), descriptions: new Set<string>() };
  const types = { "/": "ProfilePage", "/about": "AboutPage", "/contact": "ContactPage", "/privacy": "WebPage" };
  const sitemap = await (await request.get("/sitemap.xml")).text();

  for (const [path, type] of Object.entries(types)) {
    const html = await (await request.get(path)).text();
    const find = (pattern: RegExp) => html.match(pattern)?.[1] ?? "";
    const url = path === "/" ? origin : origin + path;
    expect(find(/<link rel="canonical" href="([^"]+)"/)).toBe(url);
    expect(find(/<meta property="og:url" content="([^"]+)"/)).toBe(url);
    seen.titles.add(find(/<title>([^<]+)/));
    const description = find(/<meta name="description" content="([^"]+)"/);
    expect(description.length).toBeGreaterThan(70);
    expect(description.length).toBeLessThan(161);
    seen.descriptions.add(description);

    const data = JSON.parse(find(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/));
    expect(data["@graph"][0]).toMatchObject({ "@type": type, url: origin + path });
    expect(html.match(/<h1\b/g)).toHaveLength(1);
    expect(sitemap).toContain(`<loc>${origin}${path}</loc>`);
  }
  expect(seen.titles.size).toBe(4);
  expect(seen.descriptions.size).toBe(4);

  // Pages must be reachable by links, not only through the sitemap.
  expect(await (await request.get("/")).text()).toContain('href="/about"');
  expect(await (await request.get("/nope")).text()).toContain("noindex");
  expect((await request.get("/llms.txt")).headers()["content-type"]).toContain("utf-8");
});
