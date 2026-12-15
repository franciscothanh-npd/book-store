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
const readerDialog = document.getElementById("reader-dialog");
const readerFrame = document.getElementById("reader-frame");
const readerTitle = document.getElementById("reader-title");
let allBooks = [];
let activeCategory = "all";

document.getElementById("year").textContent = new Date().getFullYear();

function isPublicBook(book) {
  return book && book.visibility === "PUBLIC" && book.approved === true;
}
function safeText(value, fallback = "") {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  })[ch]);
}
function bookCover(book, compact = false) {
  const cover = safeText(book.cover);
  if (cover) return `<img src="${escapeHtml(cover)}" alt="Bìa sách ${escapeHtml(book.title)}" loading="lazy">`;
  return `<div class="cover-placeholder"><small>AI BOOK CREATOR</small><strong>${escapeHtml(book.title || "Tác phẩm")}</strong><span>${escapeHtml(book.author || "")}</span></div>`;
}
function formatLinks(book) {
  const labels = {pdf:"Tải PDF",docx:"Tải Word",epub:"Tải EPUB"};
  return Object.entries(labels).filter(([key]) => safeText(book.formats?.[key]))
    .map(([key,label]) => `<a href="${escapeHtml(book.formats[key])}" target="_blank" rel="noopener noreferrer">${label}</a>`).join("");
}
function renderCategories(books) {
  const categories = [...new Set(books.map(b => safeText(b.category)).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"vi"));
  categoryFilters.innerHTML = '<button class="filter-chip is-active" data-category="all" type="button">Tất cả</button>' +
    categories.map(c => `<button class="filter-chip" data-category="${escapeHtml(c)}" type="button">${escapeHtml(c)}</button>`).join("");
  categoryFilters.querySelectorAll("button").forEach(btn => {
    btn.addEventListener("click", () => {
      activeCategory = btn.dataset.category;
      categoryFilters.querySelectorAll("button").forEach(b=>b.classList.toggle("is-active",b===btn));
      renderBooks();
    });
  });
}
function filteredBooks() {
  const query = searchInput.value.trim().toLocaleLowerCase("vi");
  let books = allBooks.filter(book => {
    const categoryMatch = activeCategory === "all" || book.category === activeCategory;
    const haystack = [book.title,book.subtitle,book.author,book.category,book.description,...(book.tags||[])].join(" ").toLocaleLowerCase("vi");
    return categoryMatch && (!query || haystack.includes(query));
  });
  const sort = sortSelect.value;
  if (sort === "title") books.sort((a,b)=>safeText(a.title).localeCompare(safeText(b.title),"vi"));
  else if (sort === "author") books.sort((a,b)=>safeText(a.author).localeCompare(safeText(b.author),"vi"));
  else books.sort((a,b)=>safeText(b.updatedAt).localeCompare(safeText(a.updatedAt)));
  return books;
}
function renderBooks() {
  const books = filteredBooks();
  countNode.textContent = allBooks.length;
  emptyState.hidden = allBooks.length > 0;
  grid.hidden = books.length === 0;
  if (allBooks.length > 0 && books.length === 0) {
    grid.hidden = false;
    grid.innerHTML = '<p class="empty-state">Không tìm thấy sách phù hợp. Hãy thử từ khóa hoặc danh mục khác.</p>';
    return;
  }
  grid.innerHTML = books.map(book => `
    <article class="book-card" data-id="${escapeHtml(book.id)}" tabindex="0" role="button" aria-label="Xem thông tin sách ${escapeHtml(book.title)}">
      <div class="book-cover">${bookCover(book)}</div>
      <div class="book-info">
        <span class="book-category">${escapeHtml(book.category || "Sách")}</span>
        <h3 class="book-title">${escapeHtml(book.title)}</h3>
        <p class="book-author">${escapeHtml(book.author || "Chưa cập nhật tác giả")}</p>
        <p class="book-description">${escapeHtml(book.description || "")}</p>
        <div class="card-actions"><button type="button" data-open="${escapeHtml(book.id)}">Chi tiết sách ↗</button><span>${escapeHtml(book.language || "Tiếng Việt")}</span></div>
      </div>
    </article>`).join("");
  grid.querySelectorAll(".book-card").forEach(card => {
    const open = () => showBook(card.dataset.id);
    card.addEventListener("click", open);
    card.addEventListener("keydown", e => { if(e.key==="Enter" || e.key===" "){e.preventDefault();open();} });
  });
}
function showBook(id) {
  const book = allBooks.find(b=>b.id===id);
  if (!book) return;
  const readerButton = safeText(book.readerUrl)
    ? '<button class="reader-open" id="open-reader" type="button">Đọc trực tuyến</button>' : "";
  detailContent.innerHTML = `
    <div class="book-detail">
      <div class="book-detail-cover-wrap">${bookCover(book)}</div>
      <div>
        <span class="book-category">${escapeHtml(book.category || "Sách")}</span>
        <h2>${escapeHtml(book.title)}</h2>
        <p>${escapeHtml(book.subtitle || "")}</p>
        <div class="detail-meta">Tác giả: ${escapeHtml(book.author || "Chưa cập nhật")} · Ngôn ngữ: ${escapeHtml(book.language || "Tiếng Việt")} ${book.year ? "· Năm: "+escapeHtml(book.year) : ""}</div>
        <p>${escapeHtml(book.description || "")}</p>
        <div class="download-list">${readerButton}${formatLinks(book)}</div>
      </div>
    </div>`;
  bookDialog.showModal();
  const readBtn = document.getElementById("open-reader");
  if (readBtn) readBtn.addEventListener("click",()=>openReader(book));
}
function openReader(book) {
  if (!safeText(book.readerUrl)) return;
  bookDialog.close();
  readerTitle.textContent = book.title;
  readerFrame.src = book.readerUrl;
  readerDialog.showModal();
}
function closeReader() {
  readerDialog.close();
  readerFrame.src = "about:blank";
}
document.getElementById("reader-close").addEventListener("click",closeReader);
readerDialog.addEventListener("click",e=>{if(e.target===readerDialog)closeReader();});
bookDialog.addEventListener("click",e=>{if(e.target===bookDialog)bookDialog.close();});
searchInput.addEventListener("input",renderBooks);
sortSelect.addEventListener("change",renderBooks);

fetch(BOOKS_URL)
  .then(response=>{if(!response.ok) throw new Error("HTTP "+response.status);return response.json();})
  .then(data=>{
    allBooks = Array.isArray(data) ? data.filter(isPublicBook) : [];
    renderCategories(allBooks);
    renderBooks();
  })
  .catch(error=>{
    console.error("Book catalogue load error:",error);
    loadError.hidden=false;
    emptyState.hidden=true;
  });
