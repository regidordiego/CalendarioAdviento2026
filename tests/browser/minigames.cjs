// Optional browser regression suite. Uses a running Vite server and a local Chrome.
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");

async function exercise(browser, mode) {
  const touch = mode === "touch";
  const context = await browser.newContext({
    viewport: touch ? { width: 390, height: 844 } : { width: 1160, height: 820 },
    hasTouch: touch,
    isMobile: touch,
    reducedMotion: touch ? "reduce" : "no-preference",
    timezoneId: "America/New_York",
  });
  const page = await context.newPage();
  page.setDefaultTimeout(4500);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const cdp = await context.newCDPSession(page);
  const action = (selector) => touch ? page.locator(selector).tap() : page.locator(selector).click();
  const day = (n) => action(`[data-day="${n}"]`);
  const count = async (n) => assert.equal(await page.locator("#progress").getAttribute("aria-valuenow"), String(n));
  const close = async () => {
    await action("[data-close].close-button");
    try {
      await page.locator("dialog[open]").waitFor({ state: "hidden" });
    } catch (error) {
      console.error("Dialog after close attempt:", await page.locator("dialog").innerText());
      throw error;
    }
  };
  const setDate = async (date) => {
    await page.clock.setFixedTime(new Date(date));
    await page.reload();
    await page.locator("[data-day='24']").waitFor();
  };
  async function gesture(type, x, y) {
    if (touch) {
      return cdp.send("Input.dispatchTouchEvent", {
        type, touchPoints: ["touchEnd", "touchCancel"].includes(type) ? [] : [{ x, y, id: 1 }],
      });
    }
    if (type === "touchStart") { await page.mouse.move(x, y); await page.mouse.down(); }
    if (type === "touchMove") await page.mouse.move(x, y);
    if (type === "touchEnd") await page.mouse.up();
  }
  await page.clock.setFixedTime(new Date("2026-12-01T18:00:00Z"));
  await page.goto(process.env.CALENDAR_URL || "http://127.0.0.1:5174/");
  assert.equal(await page.locator("#welcome .first-seal").count(), 0);
  assert.equal(await page.locator("#welcome .welcome-letter").count(), 0);
  await action("[data-discover]");
  await page.locator("[data-day='2']").click({ force: true });
  await page.locator(".toast:not([hidden])").waitFor();
  assert.equal(await page.locator("dialog[open]").count(), 0);
  await count(0);
  await setDate("2026-12-24T12:00:00Z");

  await day(2);
  await count(0);
  assert.doesNotMatch(await page.locator("dialog").innerText(), /paquetito|Kit Kat/i);
  assert.equal(await page.locator(".scratch-photo").count(), 1);
  assert.equal(await page.locator("dialog .photo-frame").count(), 0);
  await page.keyboard.press("Escape");
  await page.locator("dialog[open]").waitFor({ state: "hidden" });
  await day(2);
  const canvas = page.locator("canvas");
  await canvas.hover({ trial: true });
  const box = await canvas.boundingBox();
  const pos = (x, y) => [box.x + x * box.width, box.y + y * box.height];
  for (let row = 0; row < 6 && await canvas.count(); row++) {
    const height = .09 + .16 * row;
    await gesture("touchStart", ...pos(.045, height));
    for (let i = 1; i <= 8 && await canvas.count(); i++) {
      await gesture("touchMove", ...pos(.045 + i * .112, height));
    }
    await gesture("touchEnd");
  }
  await page.getByText(/Busca el paquetito número 2\./).waitFor();
  assert.equal(await page.locator("dialog .photo-frame img").count(), 1);
  assert.equal(await page.locator("dialog .parcel-tag").count(), 0);
  await count(1);
  await close();
  await page.reload();
  await day(2);
  assert.equal(await canvas.count(), 0);
  await count(1);
  await close();

  await day(3);
  assert.equal(await page.locator(".serum-drop").count(), 8);
  assert.doesNotMatch(await page.locator("dialog").innerText(), /mascarilla|paquetito/i);
  await count(1);
  await page.keyboard.press("Escape");
  await page.locator("dialog[open]").waitFor({ state: "hidden" });
  await day(3);
  for (let i = 0; i < 8; i++) await action(`.serum-drop:nth-child(${i + 1})`);
  await page.getByText(/Hoy toca un poquito de cuidado y cariño. Busca el paquetito número 3. ❤️/).waitFor();
  await count(2);
  await close();
  await day(3);
  assert.equal(await page.locator("dialog .serum-drop").count(), 0);
  await close();

  await day(4);
  assert.equal(await page.locator(".heart-choice").count(), 3);
  assert.equal(await page.locator("dialog .heart-keepsakes").count(), 0);
  await action('[data-heart="2"]');
  await action('[data-heart="2"]');
  assert.match(await page.locator(".heart-progress").innerText(), /1 de 3/);
  await action('[data-heart="0"]');
  await action('[data-heart="1"]');
  await page.getByText(/Busca el paquetito número 4\. ❤️/).waitFor();
  assert.equal(await page.locator("dialog .heart-keepsakes p").count(), 3);
  await count(3);
  await close();
  await page.reload();
  await day(4);
  assert.equal(await page.locator("dialog .heart-choice").count(), 0);
  assert.equal(await page.locator("dialog .heart-keepsakes p").count(), 3);
  await count(3);
  await close();

  await day(5);
  assert.equal(await page.locator(".voucher-gallery").count(), 0);
  assert.equal(await page.locator(".game-skip").count(), 0);
  if (!touch) {
    await page.locator(".voucher-seal").press("Enter");
    await page.keyboard.press("Escape");
    await page.locator("dialog[open]").waitFor({ state: "hidden" });
    await day(5);
    await count(3);
  }
  await action(".voucher-seal");
  await page.locator("dialog .voucher-gallery").waitFor();
  assert.equal(await page.locator("dialog .voucher-gallery .voucher-ticket").count(), 2);
  assert.equal(await page.locator("dialog .voucher-viewer, dialog .voucher-return").count(), 0);
  await count(4);
  await action("dialog .voucher-gallery .voucher-ticket:first-child .voucher-turn");
  assert.equal(await page.locator("dialog .voucher-gallery .is-flipped").count(), 1);
  await close();
  await page.reload();
  await day(5);
  assert.equal(await page.locator("dialog .voucher-seal").count(), 0);
  assert.equal(await page.locator("dialog .voucher-gallery .voucher-ticket").count(), 2);
  await count(4);
  await close();
  await day(6);
  assert.equal(await page.locator('.candle-stage[data-state="matchboxClosed"]').count(), 1);
  assert.doesNotMatch(await page.locator("dialog").innerText(), /vela aromática|paquetito/i);
  await count(4);
  await close();
  await day(6);
  const grip = await page.locator(".matchbox-grip").boundingBox();
  await gesture("touchStart", grip.x + grip.width * .35, grip.y + grip.height * .5);
  await gesture("touchMove", grip.x + grip.width * .35 + 58, grip.y + grip.height * .5);
  await gesture("touchEnd");
  await page.locator('.candle-stage[data-state="matchboxOpen"]').waitFor();
  const match = await page.locator(".loose-match").boundingBox();
  const striker = await page.locator(".matchbox-striker").boundingBox();
  await gesture("touchStart", match.x + match.width / 2, match.y + match.height / 2);
  await gesture("touchMove", striker.x + striker.width / 2, striker.y + striker.height / 2);
  await gesture("touchEnd");
  await page.locator('.candle-stage[data-state="matchLit"]').waitFor();
  const litMatch = await page.locator(".loose-match").boundingBox();
  const wick = await page.locator(".candle-wick").boundingBox();
  await gesture("touchStart", litMatch.x + litMatch.width / 2, litMatch.y + litMatch.height / 2);
  await gesture("touchMove", wick.x + wick.width / 2, wick.y + wick.height / 2);
  await gesture("touchEnd");
  await page.locator('.candle-stage[data-state="candleLit"]').waitFor();
  await page.locator('.candle-stage[data-state="revealed"]').waitFor({ timeout: 9000 });
  await page.getByText(/Busca el paquetito número 6\. ❤️/).waitFor();
  assert.equal(await page.locator("dialog.scene-candle[open]").count(), 1);
  await count(5);
  await close();
  await page.reload();
  await day(6);
  assert.equal(await page.locator('.candle-stage[data-state="revealed"]').count(), 1);
  await count(5);
  await action(".candle-replay");
  await action(".candle-next");
  await action(".candle-next");
  await action(".candle-next");
  await page.locator('.candle-stage[data-state="revealed"]').waitFor({ timeout: 9000 });
  await count(5);
  await close();
  await day(7);
  assert.equal(await page.locator('.luck-stage[data-state="idle"]').count(), 1);
  assert.doesNotMatch(await page.locator("dialog").innerText(), /Reese|paquetito/i);
  await count(5);
  const lever = await page.locator(".luck-lever").boundingBox();
  const leverX = lever.x + lever.width / 2;
  const leverY = lever.y + lever.height * .25;
  await gesture("touchStart", leverX, leverY);
  await gesture("touchMove", leverX, leverY + 20);
  await gesture("touchEnd");
  assert.equal(await page.locator('.luck-stage[data-state="idle"]').count(), 1);
  await gesture("touchStart", leverX, leverY);
  await gesture("touchMove", leverX, leverY + 62);
  await gesture("touchEnd");
  await page.locator('.luck-stage[data-state="ticketDispensing"]').waitFor({ timeout: 6500 });
  assert.equal(await page.locator(".luck-reel-track .luck-reel-cell:last-child .luck-heart").count(), 3);
  const ticket = await page.locator(".luck-ticket").boundingBox();
  await gesture("touchStart", ticket.x + ticket.width / 2, ticket.y + ticket.height * .88);
  await gesture("touchMove", ticket.x + ticket.width / 2, ticket.y + ticket.height * .88 + 42);
  await gesture("touchEnd");
  await page.locator('.luck-stage[data-state="revealed"]').waitFor();
  await page.getByText(/Busca el paquetito número 7\. ❤️/).waitFor();
  await count(6);
  await close();
  await page.reload();
  await day(7);
  assert.equal(await page.locator('.luck-stage[data-state="revealed"]').count(), 1);
  await count(6);
  await action(".luck-replay");
  await action(".luck-spin");
  await page.locator('.luck-stage[data-state="ticketDispensing"]').waitFor({ timeout: 6500 });
  await action(".luck-extract");
  await count(6);
  await close();
  await day(9);
  await action("[data-answer='0']");
  assert.match(await page.locator(".quiz-feedback").innerText(), /otro intento/);
  await action("[data-hint]");
  assert.match(await page.locator(".quiz-feedback").innerText(), /opción B/);
  await action("[data-answer='1']");
  await action("[data-continue]");
  await page.locator("dialog .photo-frame").waitFor();
  await count(7);
  await close();

  for (let n = 1; n <= 24; n++) {
    if ([2, 3, 4, 5, 6, 7, 9].includes(n)) continue;
    await day(n);
    if (n === 1) {
      await count(7);
      assert.equal(await page.locator("dialog .first-letter").count(), 0);
      assert.equal(await page.locator("dialog .first-skip").count(), 0);
      await page.keyboard.press("Escape");
      await page.locator("dialog[open]").waitFor({ state: "hidden" });
      await day(1);
      await action("dialog .first-seal");
      await page.locator("dialog .first-letter").waitFor();
      await count(8);
      await close();
      await day(1);
      assert.equal(await page.locator("dialog .first-seal").count(), 0);
    }
    assert.equal(await page.locator(".game-body").count(), 0);
    await close();
  }
  await count(24);
  assert.equal(await page.locator("[data-anniversary]").getAttribute("aria-disabled"), "true");
  await setDate("2026-12-28T23:00:00Z");
  await count(24);
  await action("[data-anniversary]");
  await page.getByRole("heading", { name: "Nuestro álbum" }).waitFor();
  assert.deepEqual(errors, []);
  await context.close();
  console.log(`${mode}: gates, gestures, cancellation, quiz, vouchers, persistence and anniversary OK`);
}

async function run() {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, chromiumSandbox: true });
  try {
    for (const mode of (process.argv.length > 2 ? process.argv.slice(2) : ["mouse", "touch"])) {
      await exercise(browser, mode);
    }
  } finally {
    await browser.close();
  }
}
run().catch((error) => { console.error(error); process.exitCode = 1; });
