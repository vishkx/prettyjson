import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { THEMES } from "../src/lib/theme-colors";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem("prettyjson-tour-completed", "true"),
  );
  await page.goto("/");
  await expect(page.getByLabel("JSON tool")).toBeVisible();
});
async function chooseTool(page: Page, name: string) {
  await page.getByRole("combobox", { name: "JSON tool" }).click();
  await page.getByRole("option", { name, exact: true }).click();
}
async function upload(page: Page, text: string) {
  await page
    .locator("input[type=file]")
    .first()
    .setInputFiles({
      name: "sample.txt",
      mimeType: "text/plain",
      buffer: Buffer.from(text),
    });
}
test("exact numbers, command palette, graph, search and restore", async ({
  page,
}) => {
  await upload(page, '{"user":{"id":9007199254740993123}}');
  await expect(
    page.locator("pre").filter({ hasText: "9007199254740993123" }).first(),
  ).toBeVisible();
  await page.keyboard.press("Control+k");
  await page.getByRole("option", { name: "Graph", exact: true }).click();
  await page.getByRole("dialog").getByRole("button", { name: /user/ }).click();
  await expect(page.getByRole("dialog")).toContainText("9007199254740993123");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await chooseTool(page, "Search");
  await page.getByLabel("Search keys, values and paths").fill("id");
  await page.getByText("Run in new tab").click();

  await expect(page.getByText("JSON 2", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: /Storage/ }).click();
  await page.getByLabel("Restore tabs").check();
  await expect
    .poll(() =>
      page.evaluate(() => sessionStorage.getItem("prettyjson.session.v1")),
    )
    .toContain("9007199254740993123");
  await page.reload();
  await expect(page.getByText("JSON 2", { exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.getByRole("button", { name: /Storage/ }).click();
  await page.getByLabel("Restore tabs").uncheck();
  expect(
    await page.evaluate(() => sessionStorage.getItem("prettyjson.session.v1")),
  ).toBeNull();
});
test("JWT input and decoded claims are excluded from automatic storage", async ({
  page,
}) => {
  await page.getByRole("button", { name: /Storage/ }).click();
  await page.getByLabel("Restore tabs").check();
  await page.getByLabel("Save last 5 locally").check();
  await page.keyboard.press("Escape");
  await upload(page, "eyJhbGciOiJub25lIn0.eyJzdWIiOiJwcml2YXRlIn0.");
  await chooseTool(page, "Decode JWT");
  await page.getByText("Run in new tab").click();

  await expect(page.getByText("JSON 2", { exact: true })).toBeVisible();
  await page.waitForTimeout(1200);
  const saved = await page.evaluate(() => [
    sessionStorage.getItem("prettyjson.session.v1"),
    localStorage.getItem("prettyjson.history.v1"),
  ]);
  expect(JSON.parse(saved[0]!).tabs).toEqual(["", ""]);
  expect(saved[1]).toBe("[]");
});
test("GitHub link has a name even without a star count", async ({ page }) => {
  await expect(
    page.getByRole("link", { name: /^GitHub repository/ }),
  ).toBeVisible();
});
test("theme and viewport audit", async ({ page }) => {
  test.setTimeout(120000);
  for (const mode of ["light", "dark"] as const) {
    const width = mode === "light" ? 1280 : 390;
    await page.setViewportSize({ width, height: 840 });
    await page.emulateMedia({ colorScheme: mode });
    await expect(page.locator("html")).toHaveClass(new RegExp(mode));
    for (const theme of Object.keys(THEMES)) {
      await page.evaluate((name) => {
        localStorage.setItem("themeColor", name);
        window.dispatchEvent(
          new StorageEvent("storage", { key: "themeColor", newValue: name }),
        );
      }, theme);
      const primary = THEMES[theme as keyof typeof THEMES][mode].primary;
      await expect
        .poll(() =>
          page.evaluate(() =>
            document.documentElement.style.getPropertyValue("--primary"),
          ),
        )
        .toBe(primary);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
      await page.evaluate(async () => {
        await Promise.allSettled(
          document
            .getAnimations()
            .filter((a) => a instanceof CSSTransition)
            .map((a) => a.finished),
        );
      });
      const report = await new AxeBuilder({ page }).analyze();
      expect
        .soft(
          report.violations.map((v) => [
            v.id,
            v.nodes.map((n) => [n.target, n.failureSummary]),
          ]),
          theme + " " + mode,
        )
        .toEqual([]);
    }
  }
});
test("converters download files and schema generation opens a new document", async ({
  page,
}) => {
  await upload(page, '{"name":"Ada","active":true}');

  for (const [name, extension] of [
    ["XML", "xml"],
    ["TOML", "toml"],
    ["JavaScript", "mjs"],
  ]) {
    await chooseTool(page, name);
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download", exact: true }).click();
    expect((await download).suggestedFilename()).toBe(
      "prettyjson." + extension,
    );
  }
  await chooseTool(page, "Generate schema");
  await page.getByText("Run in new tab").click();
  await expect(page.getByText("JSON 2", { exact: true })).toBeVisible();
  await chooseTool(page, "Schema");
  await page
    .getByLabel("JSON Schema", { exact: true })
    .fill('{"type":"object"}');
  await page.getByRole("button", { name: "Validate", exact: true }).click();
  await expect(
    page.getByText("Matches the schema", { exact: true }),
  ).toBeVisible();
});

test("offline shell loads tools and renders null after the worker takes control", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.context().setOffline(true);
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.getByText("Paste example", { exact: true }).first().click();
  await expect(page.locator(".monaco-editor").first()).toBeVisible();
  await expect(
    page
      .locator("span.text-muted-foreground")
      .filter({ hasText: /^null$/ })
      .first(),
  ).toBeVisible();
  await chooseTool(page, "Flatten");
  await page.getByText("Run in new tab").click();
  await expect(page.getByText("JSON 2", { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
  await page.goto("/privacy", { waitUntil: "domcontentloaded" });
  await expect(
    page.getByRole("heading", { name: "Privacy at PrettyJSON" }),
  ).toBeVisible();
});

test("refresh paints the saved palette before hydration and keeps it", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.addInitScript(() => {
    localStorage.setItem("theme", "system");
    localStorage.setItem("themeColor", "RetroArcade");
    const frames: string[] = [];
    Object.assign(window, { paletteFrames: frames });
    function sample() {
      if (document.body && document.querySelector("main")) {
        const styles = getComputedStyle(document.documentElement);
        const value = styles.getPropertyValue("--primary").trim();
        if (value && frames.at(-1) !== value) frames.push(value);
      }
      requestAnimationFrame(sample);
    }
    requestAnimationFrame(sample);
  });
  await page.route("**/_next/static/**/*.js*", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 350));
    await route.continue();
  });
  await page.reload();
  await chooseTool(page, "Search");
  await expect(page.getByRole("searchbox")).toBeVisible();
  await expect
    .poll(
      () =>
        page.evaluate(
          () => (window as Window & { paletteFrames?: string[] }).paletteFrames,
        ),
      { timeout: 1500 },
    )
    .toEqual([THEMES.RetroArcade.dark.primary]);
});

test("closing a populated tab requires confirmation", async ({ page }) => {
  await page.getByRole("button", { name: "New tab", exact: true }).click();
  await upload(page, '{"keep":true}');
  await expect(
    page.getByRole("button", { name: "Copy input" }).first(),
  ).toBeEnabled();
  await page.getByRole("button", { name: "Close tab" }).click();
  await expect(page.getByRole("alertdialog")).toBeVisible();
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(page.getByText("JSON 2", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Close tab" }).click();
  await page.getByRole("button", { name: "Discard tab" }).click();
  await expect(page.getByText("JSON 2", { exact: true })).toHaveCount(0);
});
