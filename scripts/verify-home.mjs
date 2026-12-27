import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { createRequire } from "node:module";

// Resolve playwright-core without polluting project package.json
const SCRATCH_PKG =
  "C:\\Users\\User\\.gemini\\antigravity\\scratch\\teamwork_tmp\\c864ae88-ac3f-45ef-96f2-cc22077026e8\\package.json";

function loadPlaywright() {
  const requireHere = createRequire(import.meta.url);
  try {
    return requireHere("playwright-core");
  } catch {
    if (process.env.PLAYWRIGHT_CORE_PATH) {
      return requireHere(process.env.PLAYWRIGHT_CORE_PATH);
    }
    if (fs.existsSync(SCRATCH_PKG)) {
      const requireScratch = createRequire(SCRATCH_PKG);
      return requireScratch("playwright-core");
    }
    throw new Error(
      "Could not locate playwright-core. Set PLAYWRIGHT_CORE_PATH or install it in scratch workspace."
    );
  }
}

const { chromium } = loadPlaywright();

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  path.join(
    os.homedir(),
    "AppData\\Local\\Google\\Chrome\\Application\\chrome.exe"
  ),
].filter(Boolean);

function findChromePath() {
  for (const candidate of CHROME_CANDIDATES) {
    if (fs.existsSync(candidate)) return candidate;
  }
  return undefined;
}

const PROJECT_TITLES = [
  "Oryzo AI",
  "Atlas Motion",
  "Devin AI",
  "Of The Oak",
  "Everswap",
  "Porsche: Dream Machine",
  "Synthetic Human",
  "Meta: Spatial Fusion",
  "Spaace - NFT Marketplace",
  "DDD 2024",
  "Choo Choo World",
  "Soda Experience",
];

const EXPECTED_SECTIONS = [
  {
    name: "Hero",
    texts: [
      "We create 3D visual storytelling",
      "and interactive web experiences",
      "that help brands stand out",
      "SCROLL TO EXPLORE",
    ],
    anchorText: "We create 3D visual storytelling",
  },
  {
    name: "Showreel / Bold Ideas",
    texts: [
      "Bold Ideas,",
      "Brought to Life",
      "We combine design, motion, 3D, and development",
      "OUR APPROACH",
      "PLAY",
      "REEL",
    ],
    anchorText: "Bold Ideas,",
  },
  {
    name: "Featured Work",
    texts: ["Featured Work", ...PROJECT_TITLES, "SEE ALL PROJECTS"],
    anchorText: "Featured Work",
  },
  {
    name: "Goal & Tunnel",
    texts: [
      "Where Creative Ideas Become Immersive Experiences",
      "STEP INTO A NEW WORLD",
      "AND LET YOUR",
      "IMAGINATION RUN WILD",
    ],
    anchorText: "Where Creative Ideas Become Immersive Experiences",
  },
  {
    name: "End CTA",
    texts: [
      "IS YOUR BIG IDEA READY TO GO WILD?",
      "Let's work",
      "together!",
      "CONTINUE TO SCROLL",
    ],
    anchorText: "IS YOUR BIG IDEA READY TO GO WILD?",
  },
  {
    name: "Footer",
    texts: [
      "Suite 2",
      "Bristol, BS1 4AA",
      "hello@lusion.co",
      "business@lusion.co",
      "Subscribe to",
      "©2026 LUSION Creative Studio",
      "labs.lusion.co",
      "Built by Lusion with",
    ],
    anchorText: "Suite 2",
  },
  {
    name: "ScrollNavFooter",
    texts: ["KEEP SCROLLING", "ABOUT US", "NEXT PAGE"],
    anchorText: "KEEP SCROLLING",
  },
];

function parseArgs(argv) {
  const opts = {
    url: "http://localhost:3000/",
    compare: false,
    outDir: null,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--compare") {
      opts.compare = true;
    } else if (arg === "--url" && argv[i + 1]) {
      opts.url = argv[++i];
    } else if (arg === "--out" && argv[i + 1]) {
      opts.outDir = argv[++i];
    }
  }
  return opts;
}

class AssertionTracker {
  constructor(scope) {
    this.scope = scope;
    this.results = [];
  }

  pass(name, detail = "") {
    this.results.push({ status: "PASS", name, detail });
    console.log(`  [PASS] (${this.scope}) ${name}${detail ? ` — ${detail}` : ""}`);
  }

  fail(name, detail = "") {
    this.results.push({ status: "FAIL", name, detail });
    console.error(`  [FAIL] (${this.scope}) ${name}${detail ? ` — ${detail}` : ""}`);
  }

  check(name, condition, detail = "") {
    if (condition) {
      this.pass(name, detail);
    } else {
      this.fail(name, detail);
    }
    return Boolean(condition);
  }

  get failedCount() {
    return this.results.filter((r) => r.status === "FAIL").length;
  }
}

async function waitForPreloaderExit(page, timeoutMs = 3000) {
  const start = Date.now();
  await page.waitForFunction(
    () => {
      const loader = document.querySelector('[role="status"][aria-label*="Loading"]');
      const h1 = document.querySelector("h1");
      const h1Visible =
        h1 &&
        getComputedStyle(h1).visibility !== "hidden" &&
        parseFloat(getComputedStyle(h1).opacity || "1") > 0;
      if (!loader) return Boolean(h1Visible);
      const style = getComputedStyle(loader);
      const hidden =
        style.display === "none" ||
        style.visibility === "hidden" ||
        style.pointerEvents === "none";
      return hidden && Boolean(h1Visible);
    },
    null,
    { timeout: timeoutMs }
  );
  return Date.now() - start;
}

async function checkWordmarkVisibilityAndBlending(page, label) {
  return page.evaluate((phaseLabel) => {
    const wordmark =
      document.querySelector('a[aria-label*="LUSION"]') ||
      document.querySelector('a[href="#top"] svg')?.closest("a");
    if (!wordmark) {
      return { found: false, phaseLabel };
    }
    const rect = wordmark.getBoundingClientRect();
    const cs = getComputedStyle(wordmark);
    const svg = wordmark.querySelector("svg");
    const svgCs = svg ? getComputedStyle(svg) : null;

    // Check ancestor chain for isolation / transform / filter that breaks mix-blend-mode: exclusion
    const blockingAncestors = [];
    let cur = wordmark.parentElement;
    while (cur && cur !== document.documentElement) {
      const acs = getComputedStyle(cur);
      const hasTransform = acs.transform && acs.transform !== "none";
      const hasIsolation = acs.isolation === "isolate";
      const hasFilter = acs.filter && acs.filter !== "none";
      const hasOpacity = parseFloat(acs.opacity || "1") < 1;
      if (hasTransform || hasIsolation || hasFilter || hasOpacity) {
        blockingAncestors.push({
          tag: cur.tagName.toLowerCase(),
          id: cur.id || null,
          transform: acs.transform,
          isolation: acs.isolation,
          filter: acs.filter,
          opacity: acs.opacity,
        });
      }
      cur = cur.parentElement;
    }

    // Check whether mix-blend-mode: exclusion is set on wordmark or its wrapper
    let hasExclusion = cs.mixBlendMode === "exclusion";
    let p = wordmark.parentElement;
    while (p && p !== document.documentElement) {
      if (getComputedStyle(p).mixBlendMode === "exclusion") {
        hasExclusion = true;
        break;
      }
      p = p.parentElement;
    }

    return {
      found: true,
      phaseLabel,
      width: rect.width,
      height: rect.height,
      inViewport:
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= window.innerHeight &&
        rect.right <= window.innerWidth,
      opacity: parseFloat(cs.opacity || "1"),
      visibility: cs.visibility,
      color: cs.color,
      svgColor: svgCs ? svgCs.color : null,
      hasExclusion,
      blockingAncestors,
    };
  }, label);
}

async function runViewportSuite(browser, targetUrl, viewportSpec, outDir) {
  const { name: vpName, width, height, isMobile } = viewportSpec;
  const tracker = new AssertionTracker(vpName);

  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
    isMobile: Boolean(isMobile),
    hasTouch: Boolean(isMobile),
  });

  const page = await context.newPage();

  const consoleErrors = [];
  const pageErrors = [];
  const failedResponses = [];
  const postRequests = [];

  page.on("console", (msg) => {
    if (msg.type() === "error") {
      consoleErrors.push(msg.text());
    }
  });
  page.on("pageerror", (err) => {
    pageErrors.push(String(err));
  });
  page.on("response", (res) => {
    if (res.status() >= 400) {
      failedResponses.push({ url: res.url(), status: res.status() });
    }
  });
  page.on("request", (req) => {
    if (req.method() === "POST") {
      postRequests.push({ url: req.url(), postData: req.postData() || null });
    }
  });

  const navStart = Date.now();
  await page.goto(targetUrl, { waitUntil: "domcontentloaded", timeout: 30000 });

  // 1. Preloader completion <= 3000ms
  let preloaderMs = null;
  try {
    preloaderMs = await waitForPreloaderExit(page, 3000);
    tracker.check(
      "Preloader finishes cleanly <= 3000ms and reveals Hero",
      preloaderMs <= 3000,
      `elapsed=${preloaderMs}ms`
    );
  } catch (err) {
    tracker.fail(
      "Preloader finishes cleanly <= 3000ms and reveals Hero",
      String(err)
    );
  }

  // Allow initial animations / networkidle media to settle
  await page.waitForLoadState("networkidle", { timeout: 10000 }).catch(() => {});
  await page.waitForTimeout(600);

  // Wordmark check at top (light background #F0F1FA)
  const wmTop = await checkWordmarkVisibilityAndBlending(page, "top-light");
  tracker.check(
    "BrandWordmark visible at top over light Hero",
    wmTop.found &&
      wmTop.width > 50 &&
      wmTop.height > 10 &&
      wmTop.inViewport &&
      wmTop.opacity > 0.8 &&
      wmTop.visibility !== "hidden" &&
      wmTop.hasExclusion &&
      wmTop.blockingAncestors.length === 0,
    JSON.stringify({
      size: `${Math.round(wmTop.width)}x${Math.round(wmTop.height)}`,
      color: wmTop.color,
      hasExclusion: wmTop.hasExclusion,
      blockingAncestors: wmTop.blockingAncestors,
    })
  );

  // 2. Scroll 0% -> 100% checking horizontal overflow & triggering lazy media
  const overflowSamples = [];
  const totalHeight = await page.evaluate(
    () => document.documentElement.scrollHeight
  );
  const maxScroll = Math.max(0, totalHeight - height);

  let wmDarkEnd = null;
  let wmDarkNav = null;

  for (let step = 0; step <= 10; step++) {
    const pct = step / 10;
    const targetY = Math.round(pct * maxScroll);
    await page.evaluate((y) => window.scrollTo(0, y), targetY);
    await page.waitForTimeout(250);

    const sample = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      scrollY: window.scrollY,
    }));
    if (sample.scrollWidth > sample.innerWidth) {
      overflowSamples.push({ pct: Math.round(pct * 100), ...sample });
    }

    if (step === 8) {
      // Around End CTA / Tunnel dark zone
      const endSectionY = await page.evaluate(() => {
        const el =
          document.querySelector("#end-section") ||
          Array.from(document.querySelectorAll("section, div")).find((n) =>
            (n.textContent || "").includes("IS YOUR BIG IDEA READY TO GO WILD?")
          );
        return el ? el.getBoundingClientRect().top + window.scrollY : null;
      });
      if (endSectionY !== null) {
        await page.evaluate((y) => window.scrollTo(0, y), endSectionY);
        await page.waitForTimeout(250);
        wmDarkEnd = await checkWordmarkVisibilityAndBlending(page, "dark-end-cta");
      }
    }
    if (step === 10) {
      wmDarkNav = await checkWordmarkVisibilityAndBlending(page, "bottom-dark");
    }
  }

  tracker.check(
    "Zero horizontal overflow across 0%..100% scroll",
    overflowSamples.length === 0,
    overflowSamples.length === 0
      ? `scrollHeight=${totalHeight}px, innerWidth=${width}px`
      : JSON.stringify(overflowSamples)
  );

  if (wmDarkEnd) {
    tracker.check(
      "BrandWordmark contrast/exclusion active over dark #000000 section",
      wmDarkEnd.found &&
        wmDarkEnd.inViewport &&
        wmDarkEnd.opacity > 0.8 &&
        wmDarkEnd.hasExclusion &&
        wmDarkEnd.blockingAncestors.length === 0,
      JSON.stringify({
        color: wmDarkEnd.color,
        hasExclusion: wmDarkEnd.hasExclusion,
        blockingAncestors: wmDarkEnd.blockingAncestors,
      })
    );
  } else {
    tracker.fail(
      "BrandWordmark contrast/exclusion active over dark #000000 section",
      "Could not locate #end-section"
    );
  }

  if (wmDarkNav) {
    tracker.check(
      "BrandWordmark contrast/exclusion active at page bottom",
      wmDarkNav.found &&
        wmDarkNav.inViewport &&
        wmDarkNav.opacity > 0.8 &&
        wmDarkNav.hasExclusion,
      JSON.stringify({ color: wmDarkNav.color, hasExclusion: wmDarkNav.hasExclusion })
    );
  }

  // Wait briefly for any lazy images revealed during scroll to finish decoding
  await page.waitForTimeout(600);

  // 3. Media checks: all <img> complete && naturalWidth > 0, and <video> readyState >= 2
  const mediaAudit = await page.evaluate(() => {
    const imgs = Array.from(document.querySelectorAll("img"));
    const brokenImgs = imgs
      .filter((img) => !img.complete || img.naturalWidth === 0)
      .map((img) => ({
        src: img.getAttribute("src"),
        alt: img.getAttribute("alt"),
        complete: img.complete,
        naturalWidth: img.naturalWidth,
      }));

    const videos = Array.from(document.querySelectorAll("video"));
    const videoInfo = videos.map((v) => ({
      src: v.currentSrc || v.getAttribute("src"),
      readyState: v.readyState,
      videoWidth: v.videoWidth,
      videoHeight: v.videoHeight,
      error: v.error ? v.error.message || String(v.error.code) : null,
    }));

    return {
      imgCount: imgs.length,
      brokenImgs,
      videoCount: videos.length,
      videoInfo,
    };
  });

  tracker.check(
    "All <img> elements loaded (complete && naturalWidth > 0)",
    mediaAudit.imgCount >= 12 && mediaAudit.brokenImgs.length === 0,
    `count=${mediaAudit.imgCount}, broken=${JSON.stringify(mediaAudit.brokenImgs)}`
  );

  const showreelVideoOk =
    mediaAudit.videoCount >= 1 &&
    mediaAudit.videoInfo.every((v) => v.readyState >= 2 && !v.error);
  tracker.check(
    "Showreel <video> has readyState >= 2 and no error",
    showreelVideoOk,
    JSON.stringify(mediaAudit.videoInfo)
  );

  // 4. Verbatim copy & section order audit
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(200);

  const copyAudit = await page.evaluate((sections) => {
    const rawInnerText = document.body.innerText || "";
    const normInner = rawInnerText.replace(/\s+/g, " ").trim();
    const normContent = (document.body.textContent || "")
      .replace(/\s+/g, " ")
      .trim();

    const sectionResults = sections.map((sec) => {
      const missing = [];
      for (const expected of sec.texts) {
        const expNorm = expected.replace(/\s+/g, " ").trim();
        // Check exact spaced match in innerText first; if CSS uppercase transformed it, allow case-insensitive innerText ONLY when textContent has exact case
        const inInnerExact = normInner.includes(expNorm);
        const inInnerUpper = normInner.includes(expNorm.toUpperCase());
        const inContentExact = normContent.includes(expNorm);
        if (!inInnerExact && !(inInnerUpper && inContentExact)) {
          missing.push(expected);
        }
      }

      // Find document Y position of anchorText for top-to-bottom order verification
      let anchorY = null;
      const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT
      );
      let node;
      const anchorNorm = sec.anchorText.replace(/\s+/g, " ").trim().toLowerCase();
      while ((node = walker.nextNode())) {
        const val = (node.nodeValue || "").replace(/\s+/g, " ").trim().toLowerCase();
        if (val.includes(anchorNorm)) {
          const el = node.parentElement;
          if (el) {
            const r = el.getBoundingClientRect();
            anchorY = Math.round(r.top + window.scrollY);
            break;
          }
        }
      }

      return { name: sec.name, missing, anchorY };
    });

    // Specifically verify Showreel description has spaces between words
    const hasSpacedShowreelCopy = normInner.includes(
      "We combine design, motion, 3D, and development"
    );

    return { sectionResults, hasSpacedShowreelCopy };
  }, EXPECTED_SECTIONS);

  tracker.check(
    "Showreel description has proper word spacing",
    copyAudit.hasSpacedShowreelCopy,
    "Checked innerText for 'We combine design, motion, 3D, and development'"
  );

  for (const sec of copyAudit.sectionResults) {
    tracker.check(
      `Verbatim copy in ${sec.name}`,
      sec.missing.length === 0,
      sec.missing.length === 0
        ? `anchorY=${sec.anchorY}`
        : `missing=${JSON.stringify(sec.missing)}`
    );
  }

  // Verify strictly ascending top-to-bottom order across major sections
  const anchors = copyAudit.sectionResults
    .map((s) => ({ name: s.name, y: s.anchorY }))
    .filter((s) => s.y !== null);
  let ordered = anchors.length === EXPECTED_SECTIONS.length;
  for (let i = 1; i < anchors.length; i++) {
    if (anchors[i].y < anchors[i - 1].y) {
      ordered = false;
      break;
    }
  }
  tracker.check(
    "Sections appear in exact top-to-bottom vertical order",
    ordered,
    anchors.map((a) => `${a.name}@${a.y}`).join(" -> ")
  );

  // 5. Interactive checks
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);

  // 5a. MENU -> floating cards + NewsletterForm validation + CLOSE
  try {
    const menuBtn = page.getByRole("button", { name: /open menu|menu/i }).first();
    await menuBtn.click();
    await page.waitForTimeout(450);

    const menuState = await page.evaluate(() => {
      const text = (document.body.innerText || "").replace(/\s+/g, " ");
      const labsLink = document.querySelector('a[href*="labs.lusion.co"]');
      const newsletterInputs = Array.from(
        document.querySelectorAll('input[placeholder="Your email"]')
      ).filter((el) => el.getBoundingClientRect().width > 0);
      return {
        hasHome: /\bHOME\b/.test(text),
        hasAbout: /\bABOUT US\b/.test(text),
        hasProjects: /\bPROJECTS\b/.test(text),
        hasContact: /\bCONTACT\b/.test(text),
        hasLabs: Boolean(labsLink && labsLink.getBoundingClientRect().width > 0),
        newsletterVisibleCount: newsletterInputs.length,
      };
    });

    tracker.check(
      "MENU opens floating cards (HOME, ABOUT US, PROJECTS, CONTACT, NewsletterForm, LABS)",
      menuState.hasHome &&
        menuState.hasAbout &&
        menuState.hasProjects &&
        menuState.hasContact &&
        menuState.hasLabs &&
        menuState.newsletterVisibleCount >= 1,
      JSON.stringify(menuState)
    );

    // NewsletterForm invalid + valid email submission (client-side only, zero POST)
    const menuNewsletterInput = page
      .locator('#menu-newsletter-email, input[placeholder="Your email"]')
      .first();
    await menuNewsletterInput.fill("invalid-email");
    const submitBtn = menuNewsletterInput
      .locator("..")
      .locator('button[type="submit"]');
    await submitBtn.click();
    await page.waitForTimeout(150);
    const invalidFeedback = await page
      .locator('[role="alert"]')
      .first()
      .textContent()
      .catch(() => null);
    tracker.check(
      "NewsletterForm rejects invalid email locally",
      Boolean(invalidFeedback && invalidFeedback.trim().length > 0),
      `alert=${invalidFeedback}`
    );

    await menuNewsletterInput.fill("qa-test@lusion.example");
    await submitBtn.click();
    await page.waitForTimeout(150);
    const successFeedback = await page
      .locator('[role="status"]:has-text("subscribed")')
      .first()
      .textContent()
      .catch(() => null);
    tracker.check(
      "NewsletterForm accepts valid email locally without network POST",
      Boolean(successFeedback && successFeedback.includes("subscribed")) &&
        postRequests.length === 0,
      `status=${successFeedback}, posts=${postRequests.length}`
    );

    // Close menu
    const closeMenuBtn = page
      .getByRole("button", { name: /close menu|close/i })
      .first();
    await closeMenuBtn.click();
    await page.waitForTimeout(400);
  } catch (err) {
    tracker.fail("Menu & NewsletterForm interaction", String(err));
  }

  // 5b. ContactModal via LET'S TALK (desktop) or Menu -> CONTACT / mobile Let's talk, and End CTA "Let's work together!"
  try {
    if (!isMobile) {
      await page.getByRole("button", { name: /let's talk/i }).first().click();
    } else {
      await page.getByRole("button", { name: /open menu|menu/i }).first().click();
      await page.waitForTimeout(350);
      await page
        .locator("#header-menu-talk, button:has-text(\"Let's talk\")")
        .first()
        .click();
    }
    await page.waitForTimeout(350);

    const dialog = page.getByRole("dialog").first();
    const dialogVisible = await dialog.isVisible();
    tracker.check("ContactModal opens from header/menu CTA", dialogVisible);

    if (dialogVisible) {
      const nameInput = dialog.locator('input[name="name"], input[type="text"]').first();
      const emailInput = dialog.locator('input[type="email"]').first();
      const msgInput = dialog.locator("textarea").first();
      if (await nameInput.count()) await nameInput.fill("Alex Tester");
      if (await emailInput.count()) await emailInput.fill("alex@example.com");
      if (await msgInput.count())
        await msgInput.fill("Exploring a 3D interactive brand experience.");
      await dialog.locator('button[type="submit"]').first().click();
      await page.waitForTimeout(200);
      const dialogText = await dialog.innerText();
      tracker.check(
        "ContactModal submits locally without network POST",
        /received|thank|in touch|sent/i.test(dialogText) &&
          postRequests.length === 0,
        `posts=${postRequests.length}`
      );
      await page.keyboard.press("Escape");
      await page.waitForTimeout(300);
      const stillOpen = await page.getByRole("dialog").count();
      tracker.check("ContactModal closes cleanly", stillOpen === 0);
    }
  } catch (err) {
    tracker.fail("ContactModal interaction", String(err));
  }

  // 5c. End CTA "Let's work together!" opens ContactModal
  try {
    const endBtn = page
      .locator('button:has-text("Let\'s work"), a:has-text("Let\'s work")')
      .first();
    await endBtn.scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    await endBtn.click();
    await page.waitForTimeout(300);
    const endDialogVisible = await page.getByRole("dialog").first().isVisible();
    tracker.check(
      "End CTA 'Let's work together!' opens ContactModal",
      endDialogVisible
    );
    if (endDialogVisible) {
      await page.keyboard.press("Escape");
      await page.waitForTimeout(250);
    }
  } catch (err) {
    tracker.fail("End CTA ContactModal interaction", String(err));
  }

  // 5d. PLAY REEL opens ShowreelModal and closes cleanly
  try {
    const playBtn = page
      .locator('button:has-text("PLAY"), button[aria-label*="reel" i]')
      .first();
    await playBtn.scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    await playBtn.click();
    await page.waitForTimeout(350);
    const modal = page.getByRole("dialog", { name: /showreel/i }).first();
    const openOk = await modal.isVisible();
    const hasVideo = (await modal.locator("video").count()) > 0;
    tracker.check(
      "PLAY REEL opens ShowreelModal with <video>",
      openOk && hasVideo
    );
    const closeReelBtn = modal
      .getByRole("button", { name: /close/i })
      .first();
    await closeReelBtn.click();
    await page.waitForTimeout(250);
    const closedOk = (await page.getByRole("dialog").count()) === 0;
    tracker.check("ShowreelModal closes cleanly", closedOk);
  } catch (err) {
    tracker.fail("ShowreelModal interaction", String(err));
  }

  // 5e. Clicking a ProjectCard opens ProjectPreviewModal; SEE ALL PROJECTS opens filterable view
  try {
    const firstCard = page
      .locator(
        'button:has-text("Oryzo AI"), [role="button"]:has-text("Oryzo AI"), a:has-text("Oryzo AI")'
      )
      .first();
    await firstCard.scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    await firstCard.click();
    await page.waitForTimeout(300);
    const previewDialog = page.getByRole("dialog").first();
    const previewText = (await previewDialog.isVisible())
      ? await previewDialog.innerText()
      : "";
    tracker.check(
      "Clicking a ProjectCard opens ProjectPreviewModal",
      previewText.includes("Oryzo AI")
    );
    await page.keyboard.press("Escape");
    await page.waitForTimeout(250);

    const seeAllBtn = page
      .getByRole("button", { name: /see all projects/i })
      .first();
    await seeAllBtn.scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
    await seeAllBtn.click();
    await page.waitForTimeout(300);
    const allDialog = page.getByRole("dialog").first();
    const allOpen = await allDialog.isVisible();
    let filterWorked = false;
    if (allOpen) {
      const arBtn = allDialog.getByRole("button", { name: /^AR$/i }).first();
      if (await arBtn.count()) {
        await arBtn.click();
        await page.waitForTimeout(150);
        const filteredText = await allDialog.innerText();
        filterWorked =
          filteredText.includes("Soda Experience") &&
          !filteredText.includes("Oryzo AI");
      }
      await page.keyboard.press("Escape");
      await page.waitForTimeout(250);
    }
    tracker.check(
      "SEE ALL PROJECTS opens filterable projects view",
      allOpen && filterWorked
    );
  } catch (err) {
    tracker.fail("Featured Work modal & filter interaction", String(err));
  }

  // Optional screenshots if --out supplied
  if (outDir) {
    const vpDir = path.join(outDir, vpName);
    fs.mkdirSync(vpDir, { recursive: true });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(vpDir, "01_hero.png") });
    await page.evaluate((h) => window.scrollTo(0, h), Math.round(maxScroll * 0.45));
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(vpDir, "02_mid.png") });
    await page.evaluate((h) => window.scrollTo(0, h), maxScroll);
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(vpDir, "03_footer.png") });
  }

  // 6. Runtime errors & network failures
  tracker.check(
    "Zero console.error messages",
    consoleErrors.length === 0,
    consoleErrors.length ? JSON.stringify(consoleErrors) : "0 errors"
  );
  tracker.check(
    "Zero uncaught pageerror exceptions",
    pageErrors.length === 0,
    pageErrors.length ? JSON.stringify(pageErrors) : "0 errors"
  );
  tracker.check(
    "Zero failed network responses (status >= 400)",
    failedResponses.length === 0,
    failedResponses.length ? JSON.stringify(failedResponses) : "0 failed"
  );

  await context.close();
  return {
    viewport: vpName,
    totalHeight,
    preloaderMs,
    failedCount: tracker.failedCount,
    results: tracker.results,
  };
}

async function runLiveCompare(browser, localMetrics) {
  console.log("\n=== Comparing against live https://lusion.co/ ===");
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  await page.goto("https://lusion.co/", {
    waitUntil: "domcontentloaded",
    timeout: 45000,
  });
  await page.waitForTimeout(3500);

  const liveMetrics = await page.evaluate((titles) => {
    const bodyText = (document.body.innerText || "").replace(/\s+/g, " ");
    const h1 = document.querySelector("h1");
    const imgs = Array.from(document.querySelectorAll("img"));
    const header = document.querySelector("header");
    return {
      title: document.title,
      scrollHeight: document.documentElement.scrollHeight,
      h1FontSize: h1 ? getComputedStyle(h1).fontSize : null,
      headerHeight: header ? Math.round(header.getBoundingClientRect().height) : null,
      imgCount: imgs.length,
      matchedProjects: titles.filter((t) =>
        bodyText.toLowerCase().includes(t.toLowerCase())
      ).length,
      hasHeroCopy: bodyText
        .toLowerCase()
        .includes("3d visual storytelling"),
      hasBoldIdeas: bodyText.toLowerCase().includes("bold ideas"),
      hasGoalCopy: bodyText
        .toLowerCase()
        .includes("where creative ideas become immersive experiences"),
      hasEndCta: bodyText
        .toLowerCase()
        .includes("is your big idea ready to go wild?"),
      hasFooterAddr: bodyText.toLowerCase().includes("bristol, bs1 4aa"),
    };
  }, PROJECT_TITLES);

  console.log("  Live reference metrics:", JSON.stringify(liveMetrics, null, 2));
  console.log("  Local desktop scrollHeight:", localMetrics.totalHeight);
  await context.close();
  return liveMetrics;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const chromePath = findChromePath();
  if (!chromePath) {
    throw new Error(
      "Google Chrome not found. Set CHROME_PATH environment variable."
    );
  }

  console.log(`Verifying ${opts.url} using Chrome at ${chromePath}`);
  const browser = await chromium.launch({
    executablePath: chromePath,
    headless: true,
    args: [
      "--enable-webgl",
      "--use-gl=angle",
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
      "--ignore-gpu-blocklist",
      "--no-sandbox",
    ],
  });

  try {
    const viewports = [
      { name: "desktop-1440x900", width: 1440, height: 900, isMobile: false },
      { name: "mobile-375x812", width: 375, height: 812, isMobile: true },
    ];

    const summaries = [];
    for (const vp of viewports) {
      console.log(`\n=== Viewport: ${vp.name} ===`);
      const summary = await runViewportSuite(browser, opts.url, vp, opts.outDir);
      summaries.push(summary);
    }

    let compareData = null;
    if (opts.compare) {
      compareData = await runLiveCompare(browser, summaries[0]);
    }

    if (opts.outDir) {
      fs.mkdirSync(opts.outDir, { recursive: true });
      fs.writeFileSync(
        path.join(opts.outDir, "verify-home-report.json"),
        JSON.stringify({ url: opts.url, summaries, compareData }, null, 2)
      );
    }

    const totalFailed = summaries.reduce((acc, s) => acc + s.failedCount, 0);
    console.log(`\n=== Verification Complete: ${totalFailed} failure(s) ===`);
    process.exitCode = totalFailed > 0 ? 1 : 0;
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
