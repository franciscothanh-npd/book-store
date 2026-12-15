#!/usr/bin/env node
"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const source = fs.readFileSync("app.js", "utf8");

function makeNode() {
  return {
    innerHTML: "", textContent: "", hidden: false, value: "newest",
    addEventListener() {}, querySelectorAll() { return []; },
    showModal() {}, close() {}
  };
}
const nodes = new Map();
const context = {
  URL,
  Date,
  String,
  Array,
  Object,
  Boolean,
  Set,
  console: { error() {} },
  window: {
    location: { href: "https://example.test/book-store/", origin: "https://example.test" },
    open() { return {}; }
  },
  document: { getElementById(id) {
    if (!nodes.has(id)) nodes.set(id, makeNode());
    return nodes.get(id);
  }},
  fetch: async () => ({ ok: true, json: async () => [] })
};
vm.createContext(context);
vm.runInContext(source + "\nglobalThis.__test = { isPublicBook, safeResourceUrl, isIsoDate, escapeHtml };", context);
const { isPublicBook, safeResourceUrl, isIsoDate, escapeHtml } = context.__test;

const validBook = {
  id: "BOOK-001", title: "Sách thử nghiệm", author: "Tác giả",
  category: "Giáo dục", description: "Mô tả sách", language: "vi",
  updatedAt: "2026-12-15", approvalDate: "2026-12-15",
  rightsNote: "Quyền nội dung đã được rà soát.",
  visibility: "PUBLIC", approved: true, ownerApproved: true,
  rightsChecked: true, formats: { pdf: "books/BOOK-001/book.pdf" }
};

assert.equal(isIsoDate("2026-12-15"), true);
assert.equal(isIsoDate("2026-02-29"), false);
assert.equal(isIsoDate("2024-02-29"), true);
assert.equal(isPublicBook(validBook), true);

for (const field of ["approvalDate", "rightsNote", "ownerApproved", "rightsChecked"]) {
  const candidate = { ...validBook };
  if (field === "approvalDate") candidate.approvalDate = "";
  else if (field === "rightsNote") candidate.rightsNote = "no";
  else candidate[field] = false;
  assert.equal(isPublicBook(candidate), false, field + " must gate public visibility");
}

assert.equal(safeResourceUrl("books/BOOK-001/book.pdf"), "books/BOOK-001/book.pdf");
assert.equal(safeResourceUrl("https://cdn.example.test/book.pdf"), "https://cdn.example.test/book.pdf");
for (const url of [
  "javascript:alert(1)", "data:text/html,hello", "http://example.test/book.pdf",
  "//evil.example/book.pdf", "/books/BOOK-001/book.pdf",
  "../private.pdf", "%2e%2e/private.pdf", "books\\\\private.pdf",
  "https://user:pass@example.test/book.pdf", "books/%ZZ.pdf"
]) {
  assert.equal(safeResourceUrl(url), "", "unsafe URL must be rejected: " + url);
}
assert.equal(escapeHtml("<script>&'\""), "&lt;script&gt;&amp;&#39;&quot;");

console.log("Frontend security and publication-gate tests: PASS");
