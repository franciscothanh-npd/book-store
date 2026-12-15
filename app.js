const BOOKS_URL = "./books.json";
const grid = document.getElementById("books-grid");
const emptyState = document.getElementById("empty-state");
const loadError = document.getElementById("load-error");
const searchInput = document.getElementById("book-search");
const sortSelect = document.getElementById("book-sort");
const categoryFilters = document.getElementById("categories");
const countNode = document.getElementById("book-count");
const bookDialog = document.getElementById("book-dialog");
const detailContent = document.getElementById("book-detail-content");

let allBooks = [];
let activeCategory = "all";

document.getElementById("year").textContent = new Date().getFullYear();

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[ch]);
}

function safeText(value, fallback = "") {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function isIsoDate(value) {
  if (typeof value !== "string" || !/^\\d{4}-\\d{2}-\\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;
}

// Permit same-site relative paths and HTTPS URLs only. Reject javascript:, data:,
// credential-bearing URLs and protocol-relative links.
function safeResourceUrl(value) {
  if (typeof value !== "string" || !value.trim()) return "";
  const raw = value.trim();
  if (raw.startsWith("//")) return "";
  try {
    const parsed = new URL(raw, window.location.href);
    const hasExplicitScheme = /^[a-z][a-z0-9+.-]*:/i.test(raw);
    const sameOrigin = parsed.origin === window.location.origin;
    if (hasExplicitScheme && parsed.protocol !== "https:") return "";
    if (!sameOrigin && parsed.protocol !== "https:") return "";
    if (parsed.username || parsed.password) return "";
    if (!hasExplicitScheme) {
      const rawPath = raw.split(/[?#]/, 1)[0];
      let decodedPath;
      try {
        decodedPath = decodeURIComponent(rawPath);
      } catch {
        return "";
      }
      if (
        rawPath.startsWith("/") ||
        decodedPath.includes(String.fromCharCode(92)) ||
        decodedPath.split("/").some(segment => segment === "." || segment === "..")
      ) return "";
    }
    return raw;
  } catch {
    return "";
  }
}

function isPublicBook(book) {
  return Boolean(
    book &&
    typeof book === "object" &&
    book.visibility === "PUBLIC" &&
    book.approved === true &&
    book.ownerApproved === true &&
    book.rightsChecked === true &&
    isIsoDate(book.approvalDate) &&
    typeof book.rightsNote === "string" &&
    book.rightsNote.trim().length >= 5 &&
    isIsoDate(book.updatedAt) &&
    typeof book.id === "string" &&
    /^BOOK-[0-9]{3,}$/.test(book.id) &&
    typeof book.title === "string" &&
    book.title.trim().length > 0 &&
    typeof book.author === "string" &&
    book.author.trim().length > 0 &&
    typeof book.category === "string" &&
    book.category.trim().length > 0 &&
    typeof book.description === "string" &&
    book.description.trim().length > 0 &&
    typeof book.language === "string" &&
    book.language.trim().length >= 2 &&
    book.formats &&
    typeof book.formats === "object" &&
    ["pdf", "docx", "epub"].some(key => safeResourceUrl(book.formats[key]))
  );
}

function bookCover(book) {
  const cover = safeResourceUrl(book.cover);
  if (cover) {
    return `<img src="${escapeHtml(cover)}" alt="Bìa sách ${escapeHtml(book.title)}" loading="lazy">`;
  }
  return `<div class="cover-placeholder">
    <small>AI BOOK CREATOR</small>
    <strong>${escapeHtml(book.title || "Tác phẩm")}</strong>
    <span>${escapeHtml(book.author || "")}</span>
  </div>`;
}

function formatLinks(book) {
  const labels = { pdf: "Tải PDF", docx: "Tải Word", epub: "Tải EPUB" };
  const formats = book.formats && typeof book.formats === "object" ? book.formats : {};
  return Object.entries(labels)
    .map(([key, label]) => {
      const url = safeResourceUrl(formats[key]);
      return url
        ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`
        : "";
    })
    .filter(Boolean)
    .join("");
}

function renderCategories(books) {
  const categories = [...new Set(
    books.map(book => safeText(book.category)).filter(Boolean)
  )].sort((a, b) => a.localeCompare(b, "vi"));

  categoryFilters.innerHTML =
    '<button class="filter-chip is-active" data-category="all" type="button">Tất cả</button>' +
    categories.map(category =>
      `<button class="filter-chip" data-category="${escapeHtml(category)}" type="button">${escapeHtml(category)}</button>`
    ).join("");

  categoryFilters.querySelectorAll("button").forEach(button => {
    button.addEventListener("click", () => {
      activeCategory = button.dataset.category;
      categoryFilters.querySelectorAll("button").forEach(item =>
        item.classList.toggle("is-active", item === button)
      );
      renderBooks();
    });
  });
}

function filteredBooks() {
  const query = searchInput.value.trim().toLocaleLowerCase("vi");
  const books = allBooks.filter(book => {
    const categoryMatch = activeCategory === "all" || book.category === activeCategory;
    const tags = Array.isArray(book.tags) ? book.tags : [];
    const haystack = [
      book.title, book.subtitle, book.author, book.category, book.description, ...tags
    ].map(value => safeText(value)).join(" ").toLocaleLowerCase("vi");
    return categoryMatch && (!query || haystack.includes(query));
  });

  if (sortSelect.value === "title") {
    books.sort((a, b) => safeText(a.title).localeCompare(safeText(b.title), "vi"));
  } else if (sortSelect.value === "author") {
    books.sort((a, b) => safeText(a.author).localeCompare(safeText(b.author), "vi"));
  } else {
    books.sort((a, b) => safeText(b.updatedAt).localeCompare(safeText(a.updatedAt)));
  }
  return books;
}

function renderBooks() {
  const books = filteredBooks();
  countNode.textContent = String(allBooks.length);
  emptyState.hidden = allBooks.length > 0;
  grid.hidden = books.length === 0;

  if (allBooks.length > 0 && books.length === 0) {
    grid.hidden = false;
    grid.innerHTML = '<p class="empty-state">Không tìm thấy sách phù hợp. Hãy thử từ khóa hoặc danh mục khác.</p>';
    return;
  }

  grid.innerHTML = books.map(book => `
    <article class="book-card" data-id="${escapeHtml(book.id)}" tabindex="0">
      <div class="book-cover">${bookCover(book)}</div>
      <div class="book-info">
        <span class="book-category">${escapeHtml(book.category || "Sách")}</span>
        <h3 class="book-title">${escapeHtml(book.title)}</h3>
        <p class="book-author">${escapeHtml(book.author || "Chưa cập nhật tác giả")}</p>
        <p class="book-description">${escapeHtml(book.description || "")}</p>
        <div class="card-actions">
          <button type="button" data-open="${escapeHtml(book.id)}">Chi tiết sách ↗</button>
          <span>${escapeHtml(book.language || "Tiếng Việt")}</span>
        </div>
      </div>
    </article>`).join("");

  grid.querySelectorAll(".book-card").forEach(card => {
    card.addEventListener("click", event => {
      if (event.target.closest("button, a")) return;
      showBook(card.dataset.id);
    });
    card.addEventListener("keydown", event => {
      if ((event.key === "Enter" || event.key === " ") && event.target === card) {
        event.preventDefault();
        showBook(card.dataset.id);
      }
    });
  });
  grid.querySelectorAll("[data-open]").forEach(button => {
    button.addEventListener("click", () => showBook(button.dataset.open));
  });
}

function showBook(id) {
  const book = allBooks.find(item => item.id === id);
  if (!book) return;

  const readerUrl = safeResourceUrl(book.readerUrl);
  const readerButton = readerUrl
    ? '<button class="reader-open" id="open-reader" type="button">Đọc trực tuyến</button>'
    : "";

  detailContent.innerHTML = `
    <div class="book-detail">
      <div class="book-detail-cover-wrap">${bookCover(book)}</div>
      <div>
        <span class="book-category">${escapeHtml(book.category || "Sách")}</span>
        <h2>${escapeHtml(book.title)}</h2>
        <p>${escapeHtml(book.subtitle || "")}</p>
        <div class="detail-meta">
          Tác giả: ${escapeHtml(book.author || "Chưa cập nhật")}
          · Ngôn ngữ: ${escapeHtml(book.language || "Tiếng Việt")}
          ${book.year ? "· Năm: " + escapeHtml(book.year) : ""}
        </div>
        <p>${escapeHtml(book.description || "")}</p>
        <div class="download-list">${readerButton}${formatLinks(book)}</div>
      </div>
    </div>`;

  bookDialog.showModal();
  const readButton = document.getElementById("open-reader");
  if (readButton) readButton.addEventListener("click", () => openReader(book));
}

function openReader(book) {
  const url = safeResourceUrl(book.readerUrl);
  if (!url) return;
  window.open(url, "_blank", "noopener,noreferrer");
}
bookDialog.addEventListener("click", event => {
  if (event.target === bookDialog) bookDialog.close();
});
searchInput.addEventListener("input", renderBooks);
sortSelect.addEventListener("change", renderBooks);

fetch(BOOKS_URL)
  .then(response => {
    if (!response.ok) throw new Error("HTTP " + response.status);
    return response.json();
  })
  .then(data => {
    if (!Array.isArray(data)) throw new Error("Catalogue must be a JSON array");
    allBooks = data.filter(isPublicBook);
    renderCategories(allBooks);
    renderBooks();
  })
  .catch(error => {
    console.error("Book catalogue load error:", error);
    loadError.hidden = false;
    emptyState.hidden = true;
    grid.hidden = true;
  });
