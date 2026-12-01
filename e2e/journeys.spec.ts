import { expect, test, type Page } from "@playwright/test";

const routes = ["/", "/resume", "/privacy", "/projects/sample-laravel-api", "/projects/sample-nextjs-dashboard", "/does-not-exist"];

function trackConsole(page: Page) {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  return errors;
}

for (const route of routes) {
  test(`no overflow / console errors / broken images: ${route}`, async ({ page }) => {
    const errors = trackConsole(page);
    const res = await page.goto(route);
    expect(res?.status()).toBe(route === "/does-not-exist" ? 404 : 200);
    await page.waitForLoadState("networkidle");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    const broken = await page.evaluate(() => [...document.images].filter((i) => !i.complete || i.naturalWidth === 0).length);
    expect(broken).toBe(0);
    // A 404 response logs a resource error in the browser console by design.
    expect(errors.filter((e) => route === "/does-not-exist" ? !/404/.test(e) : true)).toEqual([]);
    await expect(page.locator("h1")).toHaveCount(1);
  });
}

test("contact links are correct", async ({ page }) => {
  await page.goto("/#contact");
  await expect(page.locator('#contact a[href="mailto:rakib701074@gmail.com"]')).toBeVisible();
  await expect(page.locator('#contact a[href="tel:+917010740413"]')).toBeVisible();
  await expect(page.locator('#contact a[href="https://github.com/rakib701074"]')).toBeVisible();
});

test("theme toggle switches and persists", async ({ page }) => {
  await page.goto("/");
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: /toggle dark\/light/i }).click();
  await expect(html).toHaveAttribute("data-theme", "light");
  await page.reload();
  await expect(html).toHaveAttribute("data-theme", "light");
});

test("skip link is first focusable and targets main", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await expect(skip).toHaveAttribute("href", "#main");
});

test("navigation: menu works at every viewport", async ({ page, viewport }) => {
  await page.goto("/");
  if ((viewport?.width ?? 0) < 1280) {
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("navigation", { name: "Mobile" }).getByRole("link", { name: "Resume" }).click();
  } else {
    await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Resume" }).click();
  }
  await expect(page).toHaveURL(/\/resume$/);
});

test("project detail reachable from home", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "View details" }).first().click();
  await expect(page).toHaveURL(/\/projects\/sample-/);
  await expect(page.getByText(/Sample \/ demonstration/)).toBeVisible();
});

test("resume: PDF downloads and print button calls window.print", async ({ page }) => {
  await page.goto("/resume");
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("link", { name: "Download PDF" }).click()]);
  expect(download.suggestedFilename()).toBe("SK-Rakip-Resume.pdf");
  await page.evaluate(() => {
    (window as unknown as { __printed: boolean }).__printed = false;
    window.print = () => { (window as unknown as { __printed: boolean }).__printed = true; };
  });
  await page.getByRole("button", { name: "Print" }).click();
  expect(await page.evaluate(() => (window as unknown as { __printed: boolean }).__printed)).toBe(true);
});

test("assistant answers from verified data (fallback)", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open portfolio assistant" }).click();
  await page.getByLabel("Your question").fill("Where did you study?");
  await page.getByRole("button", { name: "Ask", exact: true }).click();
  await expect(page.getByText(/BR Mirdha College/).first()).toBeVisible();
  await expect(page.getByText(/AI not connected/)).toBeVisible();
});

test("floating Ask button never covers page-end content", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(800);
  const ask = page.getByRole("button", { name: "Open portfolio assistant" });
  await expect(ask).toBeVisible();
  const a = (await ask.boundingBox())!;
  for (const sel of ["#contact form button[type=submit]", "#contact ul li:last-child", "footer a", "footer p"]) {
    for (const el of await page.locator(sel).all()) {
      const b = await el.boundingBox();
      if (!b) continue;
      const overlap = a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
      expect(overlap, `Ask overlaps ${sel}`).toBe(false);
    }
  }
});

test("hero animates in, then settles fully visible", async ({ page }) => {
  await page.goto("/");
  const h1 = page.locator("h1");
  await expect(h1).toHaveCSS("animation-name", "reveal-x");
  await page.waitForTimeout(1500);
  await expect(h1).toHaveCSS("opacity", "1");
  // Fully revealed: the right inset has settled to a negative overhang, not the hidden 100%.
  await expect(h1).not.toHaveCSS("clip-path", /100%/);
  await expect(h1).toContainText("SK Rakip");
});

test("hero intro text is intact for readers", async ({ page }) => {
  await page.goto("/");
  const intro = page.getByTestId("hero-intro");
  await expect(intro).toHaveText(/Full-stack developer with 3\+ years of experience building web applications with React, Next\.js, PHP and Laravel/);
  await expect(intro).toContainText("reliable deployment.");
});

test("reduced motion shows content immediately without animations", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("h1")).toHaveCSS("animation-name", "none");
  await expect(page.locator("#contact h2")).toHaveCSS("opacity", "1");
  await expect(page.locator("#skills .stagger > *").first()).toHaveCSS("opacity", "1");
});

test("sections reveal on scroll and nav highlights the active section", async ({ page, viewport }) => {
  await page.goto("/");
  const skills = page.locator("#skills .reveal").last();
  await expect(skills).not.toHaveClass(/\bin\b/);
  await page.locator("#skills").scrollIntoViewIfNeeded();
  await page.evaluate(() => document.getElementById("skills")!.scrollIntoView());
  await expect(skills).toHaveClass(/\bin\b/);
  if ((viewport?.width ?? 0) >= 1280) {
    await expect(page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Skills" })).toHaveAttribute("aria-current", "true");
  }
});

test("typing title cycles through all three titles", async ({ page }) => {
  await page.goto("/");
  const typed = page.locator(".typing-anim .gradient-text");
  await expect(page.locator("p", { has: page.locator(".typing-anim") }).locator(".sr-only")).toHaveText(
    "Full-Stack Developer | AI Agent Developer | Software Engineer",
  );
  await expect(typed).toHaveText("Full-Stack Developer", { timeout: 4000 });
  await expect(typed).toHaveText("AI Agent Developer", { timeout: 8000 });
  await expect(typed).toHaveText("Software Engineer", { timeout: 9000 });
  await expect(typed).toHaveText("Full-Stack Developer", { timeout: 10000 }); // loops
});

test("typing title reserves space (no layout shift while typing)", async ({ page }) => {
  await page.goto("/");
  const cta = page.getByRole("link", { name: "Hire Me" });
  await page.waitForTimeout(1500);
  const y1 = (await cta.boundingBox())!.y;
  await page.waitForTimeout(2500);
  const y2 = (await cta.boundingBox())!.y;
  expect(Math.abs(y1 - y2)).toBeLessThan(1);
});

test("reduced motion: static full title, no typing", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".typing-anim")).toBeHidden();
  const stat = page.locator(".typing-static");
  await expect(stat).toBeVisible();
  await expect(stat).toContainText("Full-Stack Developer");
  await expect(stat).toContainText("AI Agent Developer");
  await expect(stat).toContainText("Software Engineer");
});

test("profile photo renders in hero and About with alt text", async ({ page }) => {
  await page.goto("/");
  const imgs = page.getByRole("img", { name: "Portrait of SK Rakip" });
  await expect(imgs).toHaveCount(2);
  await page.evaluate(() => document.getElementById("about")!.scrollIntoView());
  await page.waitForTimeout(800);
  for (const img of await imgs.all()) {
    expect(await img.evaluate((e: HTMLImageElement) => e.complete && e.naturalWidth > 0)).toBe(true);
  }
});

test("Ask button never covers contact controls at any scroll position", async ({ page }) => {
  await page.goto("/");
  const root = page.locator("#assistant-root");
  const top = await page.evaluate(() => document.getElementById("contact")!.getBoundingClientRect().top + window.scrollY);
  const bottom = await page.evaluate(() => document.body.scrollHeight);
  const vh = page.viewportSize()!.height;
  let hiddenSeen = false;
  for (let y = top - 200; y <= bottom; y += Math.round(vh / 3)) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(450);
    const opacity = Number(await root.evaluate((e) => getComputedStyle(e).opacity));
    const a = (await root.boundingBox())!;
    for (const el of await page.locator("[data-avoid-fab], #contact button[type=submit]").all()) {
      const b = await el.boundingBox();
      if (!b) continue;
      const overlap = a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
      if (overlap) {
        hiddenSeen = true;
        expect(opacity, `Ask visible over a contact control at scrollY=${y}`).toBeLessThan(0.1);
      }
    }
  }
  // On wide screens the button sits outside the content column, so overlap never occurs there.
  if (page.viewportSize()!.width < 1280) expect(hiddenSeen).toBe(true);
});

test("hidden Ask button is still reachable by keyboard", async ({ page }) => {
  await page.goto("/#contact");
  await page.waitForTimeout(1200);
  const ask = page.getByRole("button", { name: "Open portfolio assistant" });
  await ask.focus();
  await expect(page.locator("#assistant-root")).toHaveCSS("opacity", "1");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("region", { name: "Portfolio assistant" })).toBeVisible();
});

test("added entrances: privacy, resume and 404 pages use rise-in", async ({ page }) => {
  await page.goto("/privacy");
  await expect(page.locator("main > div").first()).toHaveCSS("animation-name", "rise-in");
  await page.goto("/resume");
  await expect(page.locator("article.resume")).toHaveCSS("animation-name", "rise-in");
  await page.goto("/does-not-exist");
  await expect(page.locator("main > div").first()).toHaveCSS("animation-name", "rise-in");
});

test("added: project detail entrance", async ({ page }) => {
  await page.goto("/projects/sample-laravel-api");
  await expect(page.locator("article")).toHaveCSS("animation-name", "rise-in");
});

test("added: mobile menu fades in", async ({ page, viewport }) => {
  test.skip((viewport?.width ?? 0) >= 1280, "menu button only below xl");
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(page.locator("#mobile-nav")).toHaveCSS("animation-name", "fade-up");
});

test("added: assistant panel and messages animate in", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open portfolio assistant" }).click();
  await expect(page.getByRole("region", { name: "Portfolio assistant" })).toHaveCSS("animation-name", "rise-in");
  await page.getByLabel("Your question").fill("skills?");
  await page.getByRole("button", { name: "Ask", exact: true }).click();
  await expect(page.getByText(/Frontend:/)).toBeVisible();
  await expect(page.locator("[aria-live=polite] > div").last()).toHaveCSS("animation-name", "rise-in");
});

test("added: footer reveals on scroll; About grid staggers", async ({ page }) => {
  await page.goto("/");
  const footerReveal = page.locator("footer .reveal");
  await expect(footerReveal).not.toHaveClass(/(^| )in( |$)/);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(footerReveal).toHaveClass(/(^| )in( |$)/);
  await page.evaluate(() => document.getElementById("about")!.scrollIntoView());
  await expect(page.locator("#about .stagger > *").first()).toHaveCSS("animation-name", "rise-in");
});

test("added: theme change fades (theme-anim added then removed)", async ({ page }) => {
  await page.goto("/");
  // The class lives ~400ms, so record it with a MutationObserver instead of polling.
  await page.evaluate(() => {
    const w = window as unknown as { __sawAnim: boolean };
    w.__sawAnim = false;
    new MutationObserver(() => {
      if (document.documentElement.classList.contains("theme-anim")) w.__sawAnim = true;
    }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  });
  await page.getByRole("button", { name: "Toggle dark/light theme" }).click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { __sawAnim: boolean }).__sawAnim)).toBe(true);
  await expect(page.locator("html")).not.toHaveClass(/theme-anim/, { timeout: 2000 });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("added animations respect reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/privacy");
  await expect(page.locator("main > div").first()).toHaveCSS("animation-name", "none");
  await page.goto("/");
  await expect(page.locator("footer .reveal")).toHaveCSS("opacity", "1");
  await page.getByRole("button", { name: "Toggle dark/light theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("reduced motion: every newly animated surface is static and visible", async ({ page, viewport }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  // mobile menu
  if ((viewport?.width ?? 0) < 1280) {
    await page.getByRole("button", { name: "Open menu" }).click();
    await expect(page.locator("#mobile-nav")).toHaveCSS("animation-name", "none");
    await expect(page.locator("#mobile-nav")).toHaveCSS("opacity", "1");
    await page.getByRole("button", { name: "Close menu" }).click();
  }
  // theme toggle must not enable transitions
  await page.getByRole("button", { name: "Toggle dark/light theme" }).click();
  await expect(page.locator("body")).toHaveCSS("transition-duration", "0s");
  // footer
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(page.locator("footer .reveal")).toHaveCSS("opacity", "1");
  // form error messages (API mocked so this test does not consume the real contact rate limit)
  await page.route("**/api/contact", (r) => r.fulfill({ status: 422, json: { ok: false, errors: { email: "Please enter a valid email address." } } }));
  await page.getByRole("button", { name: "Send message" }).click();
  const err = page.getByText("Please enter a valid email address.");
  await expect(err).toBeVisible();
  await expect(err).toHaveCSS("animation-name", "none");
  // assistant panel + message
  await page.getByRole("button", { name: "Open portfolio assistant" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("region", { name: "Portfolio assistant" })).toHaveCSS("animation-name", "none");
  await page.getByLabel("Your question").fill("skills?");
  await page.getByRole("button", { name: "Ask", exact: true }).click();
  await expect(page.getByText(/Frontend:/)).toBeVisible();
  await expect(page.locator("[aria-live=polite] > div").last()).toHaveCSS("animation-name", "none");
});

test("public resume has no bracket placeholders", async ({ page }) => {
  await page.goto("/resume");
  const text = await page.locator("article.resume").innerText();
  expect(text).not.toMatch(/[[\]]/);
  await expect(page.getByRole("heading", { name: "Experience" })).toHaveCount(0);
});

test("hero text never leaves the viewport during its entrance and is staggered", async ({ page, viewport }) => {
  const w = viewport!.width;
  await page.addInitScript(() => {
    const w = window as unknown as { __hero: { t: number; k: string; l: number; r: number; o: number }[] };
    w.__hero = [];
    const sel: Record<string, string> = {
      loc: "section p.slide-in",
      h1: "h1",
      intro1: "[data-testid=hero-intro] span:nth-child(1)",
      intro2: "[data-testid=hero-intro] span:nth-child(2)",
      hire: "a.btn-primary.rise-in",
    };
    const t0 = performance.now();
    const tick = () => {
      const t = Math.round(performance.now() - t0);
      for (const [k, s] of Object.entries(sel)) {
        const e = document.querySelector(s);
        if (!e) continue;
        const r = e.getBoundingClientRect();
        w.__hero.push({ t, k, l: Math.round(r.left), r: Math.round(r.right), o: Number(getComputedStyle(e).opacity) });
      }
      if (t < 2400) requestAnimationFrame(tick);
    };
    document.addEventListener("DOMContentLoaded", () => requestAnimationFrame(tick));
  });
  await page.goto("/");
  await page.waitForTimeout(2800);
  const frames = await page.evaluate(() => (window as unknown as { __hero: { t: number; k: string; l: number; r: number; o: number }[] }).__hero);
  expect(frames.length).toBeGreaterThan(50);
  for (const f of frames) {
    expect(f.l, `${f.k} left edge at ${f.t}ms`).toBeGreaterThanOrEqual(0);
    expect(f.r, `${f.k} right edge at ${f.t}ms`).toBeLessThanOrEqual(w);
  }
  // Staggered: first time each element becomes visible (opacity > 0.2) must be in order.
  const firstVisible = (k: string) => frames.find((f) => f.k === k && f.o > 0.2)?.t ?? Infinity;
  expect(firstVisible("h1")).toBeLessThan(firstVisible("intro1"));
  expect(firstVisible("intro1")).toBeLessThan(firstVisible("intro2"));
  expect(firstVisible("intro2")).toBeLessThan(firstVisible("hire"));
  expect(firstVisible("hire")).toBeLessThan(Infinity);
});

test("hero description slides in with fade and is fully visible afterwards", async ({ page }) => {
  await page.goto("/");
  const line = page.locator("[data-testid=hero-intro] span").first();
  await expect(line).toHaveCSS("animation-name", "slide-in");
  await page.waitForTimeout(2200);
  await expect(line).toHaveCSS("opacity", "1");
  expect((await line.boundingBox())!.x).toBeGreaterThanOrEqual(15);
});

test("hero chips type, erase and retype in a loop without resizing", async ({ page, viewport }) => {
  test.skip((viewport?.width ?? 0) < 768, "chips are hidden below md");
  test.setTimeout(60_000);
  await page.goto("/");
  const list = page.getByRole("list", { name: "Focus areas" });
  const chip = list.getByRole("listitem").first();
  await expect(chip).toHaveCSS("animation-name", "slide-in");
  const live = chip.locator(".ty-live");
  const widthAt = async () => (await chip.boundingBox())!.width;
  const w0 = await widthAt();
  // typed fully -> erased -> typed again (the animation repeats every time)
  await expect(live).toHaveText("Web Development", { timeout: 6000 });
  await expect.poll(async () => (await live.innerText()).trim().length, { timeout: 9000 }).toBeLessThan(5);
  expect(Math.abs((await widthAt()) - w0), "chip width must not change while erasing").toBeLessThan(1);
  await expect(live).toHaveText("Web Development", { timeout: 7000 });
  expect(Math.abs((await widthAt()) - w0), "chip width must not change after retyping").toBeLessThan(1);
  // stable accessible labels
  await expect(list.locator(".sr-only")).toHaveText(["Web Development", "Next.js & React", "AI Agents", "Laravel APIs"]);
  await expect(list.locator("[aria-hidden=true]:not(svg)")).toHaveCount(8);
});

test("experience counts 0 -> 3+, holds, then restarts every time, with a stable accessible value", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/");
  const live = page.locator("[data-count]");
  const value = async () => (await live.innerText()).trim();
  await expect(live).toHaveText("0+", { timeout: 1200 }); // before the count starts
  await expect(live).toHaveText("3+", { timeout: 4000 });
  await expect.poll(value, { timeout: 8000 }).not.toBe("3+"); // restarts (resets to 0+ and counts again)
  await expect(live).toHaveText("3+", { timeout: 6000 }); // and reaches 3+ again
  await expect(page.locator("ul.rise-in li").first()).toContainText("3+ Years");
  await expect(page.locator("ul.rise-in li").first().locator(".sr-only")).toHaveText("3+");
});

test("reduced motion: chips and experience show final text statically", async ({ page, viewport }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("[data-count]")).toBeHidden();
  await expect(page.locator("ul.rise-in li").first().locator(".ty-full")).toBeVisible();
  await expect(page.locator("ul.rise-in li").first()).toContainText("3+");
  if ((viewport?.width ?? 0) >= 768) {
    const list = page.getByRole("list", { name: "Focus areas" });
    await expect(list.locator(".ty-live").first()).toBeHidden();
    await expect(list.locator(".ty-full").first()).toBeVisible();
    await expect(list.locator(".ty-full").first()).toHaveText("Web Development");
  }
});

test("scroll reveals replay every time a section leaves and re-enters the viewport", async ({ page }) => {
  await page.goto("/");
  const skills = page.locator("#skills .reveal").last();
  await page.evaluate(() => document.getElementById("skills")!.scrollIntoView());
  await expect(skills).toHaveClass(/(^| )in( |$)/);
  await expect(page.locator("#skills .stagger > *").first()).toHaveCSS("animation-name", "rise-in");
  for (let round = 0; round < 2; round++) {
    await page.evaluate(() => window.scrollTo(0, 0)); // far above: skills fully out of view
    await expect(skills).not.toHaveClass(/(^| )in( |$)/);
    await expect(page.locator("#skills .stagger > *").first()).toHaveCSS("opacity", "0");
    await page.evaluate(() => document.getElementById("skills")!.scrollIntoView());
    await expect(skills).toHaveClass(/(^| )in( |$)/);
    await expect(page.locator("#skills .stagger > *").first()).toHaveCSS("animation-name", "rise-in");
  }
});

test("section headings use the left-to-right mask and replay with their section", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.getElementById("projects")!.scrollIntoView());
  const h = page.locator("#projects h2");
  await expect(h).toHaveClass(/heading-reveal/);
  await expect(h).toHaveCSS("animation-name", "reveal-x");
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(h).toHaveCSS("animation-name", "none"); // parent lost .in
  await page.evaluate(() => document.getElementById("projects")!.scrollIntoView());
  await expect(h).toHaveCSS("animation-name", "reveal-x");
});

test("hero entrance replays when the hero returns to view; looping pieces are not restarted", async ({ page, viewport }) => {
  await page.goto("/");
  await page.waitForTimeout(3600); // hero entrance (and chip slide-ins) have finished
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(900);
  // Sample the animations frame by frame while returning to the top (smooth scroll) and record the lowest time seen.
  const mins = await page.evaluate(
    () =>
      new Promise<{ h1: number; chip: number }>((resolve) => {
        const time = (sel: string) => {
          const anim = document.querySelector(sel)?.getAnimations().find((x) => (x as CSSAnimation).animationName !== "caret-blink");
          return anim ? Number(anim.currentTime) : Infinity;
        };
        let h1 = Infinity;
        let chip = Infinity;
        const t0 = performance.now();
        window.scrollTo(0, 0);
        const tick = () => {
          h1 = Math.min(h1, time("h1"));
          chip = Math.min(chip, time("[aria-label='Focus areas'] li"));
          if (performance.now() - t0 < 2200) requestAnimationFrame(tick);
          else resolve({ h1, chip });
        };
        tick();
      }),
  );
  expect(mins.h1, "h1 mask reveal restarted").toBeLessThan(600);
  if ((viewport?.width ?? 0) >= 768) expect(mins.chip, "chip slide-in not restarted").toBeGreaterThan(1500);
  await expect(page.locator("h1")).toContainText("SK Rakip");
});

test("one shared IntersectionObserver drives all reveals", async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { __ours: number };
    w.__ours = 0;
    const Orig = window.IntersectionObserver;
    window.IntersectionObserver = class extends Orig {
      constructor(cb: IntersectionObserverCallback, opts?: IntersectionObserverInit) {
        super(cb, opts);
        if (Array.isArray(opts?.threshold) && opts!.threshold.length === 8) w.__ours += 1;
      }
    };
  });
  await page.goto("/");
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => (window as unknown as { __ours: number }).__ours)).toBe(1);
  expect(await page.locator(".reveal").count()).toBeGreaterThan(10);
});

test("other pages reveal their text: privacy, project detail and 404", async ({ page }) => {
  for (const url of ["/privacy", "/projects/sample-laravel-api", "/does-not-exist"]) {
    await page.goto(url);
    await page.waitForTimeout(400);
    const n = await page.locator(".reveal").count();
    expect(n, url).toBeGreaterThan(0);
    await expect(page.locator(".reveal").first()).toHaveClass(/(^| )in( |$)/);
  }
  await page.goto("/projects/sample-laravel-api");
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(page.locator("main h2.heading-reveal").last()).toHaveCSS("animation-name", "reveal-x");
  await expect(page.locator("main ul.stagger >> nth=-1").locator("> li").first()).toHaveCSS("animation-name", "rise-in");
});

test("navigation links, contact form and footer have entrance animations", async ({ page, viewport }) => {
  await page.goto("/");
  if ((viewport?.width ?? 0) >= 1280) {
    await expect(page.getByRole("navigation", { name: "Primary" }).getByRole("link").first()).toHaveCSS("animation-name", "rise-in");
  }
  await page.evaluate(() => document.getElementById("contact")!.scrollIntoView());
  await expect(page.locator("#contact form")).toHaveClass(/stagger/);
  await expect(page.locator("#contact form > div").first()).toHaveCSS("animation-name", "rise-in");
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(page.locator("footer .reveal > *").first()).toHaveCSS("animation-name", "rise-in");
});

test("hover: skill chips and buttons lift", async ({ page, viewport }) => {
  test.skip((viewport?.width ?? 0) < 1280, "hover is a desktop interaction");
  await page.goto("/");
  await page.evaluate(() => document.getElementById("skills")!.scrollIntoView());
  await page.waitForTimeout(1500);
  const chip = page.locator("#skills li.chip-hover").first();
  await chip.hover();
  await page.waitForTimeout(350);
  expect(await chip.evaluate((e) => getComputedStyle(e).transform)).toContain("-2");
  const btn = page.getByRole("link", { name: "Hire Me" });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(2200);
  await btn.hover();
  await page.waitForTimeout(350);
  expect(await btn.evaluate((e) => getComputedStyle(e).transform)).toContain("-2");
});

test("reduced motion: everything is visible at once and nothing replays", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const url of ["/", "/resume", "/privacy", "/projects/sample-laravel-api"]) {
    await page.goto(url);
    const hidden = await page.evaluate(() => [...document.querySelectorAll(".reveal")].filter((e) => getComputedStyle(e).opacity !== "1").length);
    expect(hidden, url + " has hidden reveals").toBe(0);
    const animated = await page.evaluate(() => document.getAnimations().filter((a) => (a as CSSAnimation).animationName !== undefined).length);
    expect(animated, url + " has running CSS animations").toBe(0);
  }
});

test("print: resume content is never left hidden by reveal animations", async ({ page }) => {
  await page.goto("/resume");
  await page.emulateMedia({ media: "print" });
  const states = await page.evaluate(() => [...document.querySelectorAll("article.resume .reveal")].map((e) => getComputedStyle(e).opacity));
  expect(states.length).toBeGreaterThan(3);
  expect(states.every((o) => o === "1")).toBe(true);
});

test("route navigation replays entrances on the new page", async ({ page, viewport }) => {
  await page.goto("/");
  if ((viewport?.width ?? 0) < 1280) {
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("navigation", { name: "Mobile" }).getByRole("link", { name: "Resume" }).click();
  } else {
    await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Resume" }).click();
  }
  await expect(page).toHaveURL(/resume/);
  await expect(page.locator("article.resume")).toHaveCSS("animation-name", "rise-in");
  await expect(page.locator("article.resume .reveal").first()).toHaveClass(/(^| )in( |$)/);
  await page.goBack();
  await expect(page.locator("h1")).toContainText("SK Rakip");
  await expect(page.locator("#skills .reveal").last()).not.toHaveClass(/(^| )in( |$)/);
});

test("assistant shows an error state when the API fails", async ({ page }) => {
  await page.route("**/api/assistant", (r) => r.fulfill({ status: 500, json: { error: "Request failed" } }));
  await page.goto("/");
  await page.getByRole("button", { name: "Open portfolio assistant" }).click();
  await page.getByLabel("Your question").fill("hello");
  await page.getByRole("button", { name: "Ask", exact: true }).click();
  await expect(page.getByText(/unavailable right now/)).toBeVisible();
});

test.describe("contact form (hits real API; desktop only to respect the rate limit)", () => {
  test.beforeEach(({ page }, testInfo) => {
    void page;
    test.skip(testInfo.project.name !== "desktop", "hits the real rate-limited API");
  });

  test("shows field errors from server-side validation", async ({ page }) => {
    await page.goto("/#contact");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByText("Please enter a valid email address.")).toBeVisible();
    await expect(page.locator("#contact form").getByLabel("Name")).toHaveAttribute("aria-invalid", "true");
  });

  test("never claims success when email is not configured", async ({ page }) => {
    await page.goto("/#contact");
    await page.locator("#contact form").getByLabel("Name").fill("Test User");
    await page.locator("#contact form").getByLabel("Email").fill("test@example.com");
    await page.locator("#contact form").getByLabel("Subject").fill("QA check");
    await page.locator("#contact form").getByLabel("Message").fill("This is an automated QA message.");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByRole("status")).toContainText(/NOT sent/);
    await expect(page.getByText("your message was sent")).toHaveCount(0);
  });
});
