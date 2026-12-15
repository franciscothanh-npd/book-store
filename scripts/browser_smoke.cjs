#!/usr/bin/env node
"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { chromium } = require("playwright");

const root = process.cwd();
const port = 4173;
const publicBook = {
  id: "BOOK-901",
  title: "Sách kiểm thử giao diện",
  subtitle: "Bản ghi dùng riêng cho kiểm thử",
  author: "AI QA",
  category: "Giáo dục",
  description: "Tác phẩm giả lập để kiểm tra tìm kiếm, bộ lọc và chi tiết.",
  language: "vi",
  year: 2026,
  updatedAt: "2026-12-15",
  approvalDate: "2026-12-15",
  rightsNote: "Fixture test only; not a real publication.",
  tags: ["kiểm thử", "giao diện"],
  cover: "",
  readerUrl: "https://example.test/reader",
  formats: { pdf: "https://example.test/book.pdf" },
  visibility: "PUBLIC",
  approved: true,
  ownerApproved: true,
  rightsChecked: true
};
const draftBook = {
  ...publicBook,
  id: "BOOK-902",
  title: "Bản thảo không được công bố",
  visibility: "DRAFT",
  approved: false,
  ownerApproved: false,
  rightsChecked: false
};

const server = http.createServer((req, res) => {
  const pathname = new URL(req.url, "http://127.0.0.1").pathname;
  if (pathname === "/books.json") {
    res.writeHead(200, { "content-type": "application/json; charset=utf-8" });
    res.end(JSON.stringify([publicBook, draftBook]));
    return;
  }
  const name = pathname === "/" ? "index.html" : pathname.slice(1);
  if (!["index.html", "styles.css", "app.js"].includes(name)) {
    res.writeHead(404); res.end("Not found"); return;
  }
  const file = path.join(root, name);
  res.writeHead(200, {
    "content-type": name.endsWith(".html") ? "text/html; charset=utf-8" :
      name.endsWith(".css") ? "text/css; charset=utf-8" : "text/javascript; charset=utf-8"
  });
  fs.createReadStream(file).pipe(res);
});

(async () => {
  let browser;
  try {
    await new Promise(resolve => server.listen(port, "127.0.0.1", resolve));
    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.route("https://fonts.googleapis.com/**", route => route.abort());
    await page.route("https://fonts.gstatic.com/**", route => route.abort());
    await page.context().route("https://example.test/**", route => route.fulfill({ status: 200, contentType: "text/html", body: "<title>Reader test</title>" }));
    await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "domcontentloaded" });
    await page.locator(".book-card").first().waitFor();
    assert.equal(await page.locator(".book-card").count(), 1, "draft must not appear in public catalogue");
    assert.equal(await page.locator("#book-count").textContent(), "1");
    assert.equal(await page.locator("#empty-state").isVisible(), false);
    assert.equal(await page.locator("#load-error").isVisible(), false);

    await page.getByRole("searchbox").fill("không có sách này");
    assert.match(await page.locator("#books-grid").innerText(), /Không tìm thấy sách phù hợp/);
    await page.getByRole("searchbox").fill("Sách kiểm thử");
    assert.equal(await page.locator(".book-card").count(), 1);

    await page.locator("#categories").getByRole("button", { name: "Giáo dục" }).click();
    assert.equal(await page.locator(".book-card").count(), 1);
    await page.locator(".book-card [data-open]").click();
    assert.equal(await page.locator("#book-dialog").evaluate(el => el.open), true);
    assert.match(await page.locator("#book-detail-content").innerText(), /Sách kiểm thử giao diện/);

    const popupPromise = page.context().waitForEvent("page");
    await page.getByRole("button", { name: "Đọc trực tuyến" }).click();
    const popup = await popupPromise;
    await popup.waitForTimeout(300);
    assert.equal(popup.url(), "https://example.test/reader");
    await popup.close();

    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.locator(".book-card").first().waitFor();
    const overflow = await page.evaluate(() =>
      document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    assert.equal(overflow, false, "mobile layout must not overflow horizontally");
    await page.screenshot({ path: "browser-qa-mobile.png", fullPage: true });
    assert.deepEqual(errors, [], "browser must not emit uncaught page errors");
    console.log("Browser smoke QA: PASS (catalogue gate, search, category, details, reader link, mobile overflow)");
  } catch (error) {
    console.error("Browser smoke QA: FAIL", error);
    process.exitCode = 1;
  } finally {
    if (browser) await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
})();
