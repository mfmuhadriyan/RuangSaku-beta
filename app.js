import {
  uid,
  defaultMenu,
  validateMenu,
  PALETTE,
  idDate,
  dateFor,
  monthName,
  money,
  pct,
  modes,
  newBook,
  exampleBook,
  planFor,
  summary,
  validateBook,
} from "./model.js";
import { icon } from "./icons.js";
import { esc, barChart, donut, statCards } from "./charts.js";

const $ = (s) => document.querySelector(s),
  dialog = $("#dialog"),
  main = $("#main");
const now = new Date(),
  today = idDate(now),
  current = today.slice(0, 7);
const demo = exampleBook(now),
  prefix = "ruangsaku.v1.",
  pageIcons = { ringkasan: "grid", transaksi: "exchange", anggaran: "pie" };
let storeReady = true,
  damaged = false;
function read(key) {
  try {
    return localStorage.getItem(prefix + key);
  } catch {
    storeReady = false;
    return null;
  }
}
let mode = read("mode") === "personal" ? "personal" : "demo",
  book,
  raw,
  month;
function loadBook() {
  damaged = false;
  raw = read(mode);
  try {
    book = raw
      ? validateBook(JSON.parse(raw))
      : mode === "demo"
        ? structuredClone(demo.book)
        : newBook();
  } catch {
    damaged = true;
    book = newBook();
  }
  const remembered = read("month." + mode);
  month =
    remembered && /^\d{4}-(0[1-9]|1[0-2])$/.test(remembered)
      ? remembered
      : mode === "demo"
        ? demo.period
        : current;
}
loadBook();
let timer,
  filters = { search: "", type: "", category: "" },
  pickerYear = +month.slice(0, 4),
  draftPlan = null,
  planMonth,
  suspendedEntry,
  entryDraft = null;
function notify(message) {
  $("#toast").textContent = message;
  $("#toast").classList.add("show");
  clearTimeout(timer);
  timer = setTimeout(() => $("#toast").classList.remove("show"), 3300);
}
function persist(next, { restore = false } = {}) {
  validateBook(next);
  if (damaged && !restore)
    throw Error("Pulihkan cadangan di Kelola data sebelum menyimpan.");
  if (!storeReady)
    throw Error(
      "Penyimpanan browser tidak tersedia. Izinkan penyimpanan lalu muat ulang.",
    );
  if (read(mode) !== raw) {
    loadBook();
    render();
    throw Error(
      "Data berubah di tab lain. Buka kembali formulir lalu coba lagi.",
    );
  }
  const data = JSON.stringify(next);
  localStorage.setItem(prefix + mode, data);
  book = next;
  raw = data;
  damaged = false;
}
function changeMode(next) {
  try {
    localStorage.setItem(prefix + "mode", next);
  } catch {
    notify("Browser tidak dapat menyimpan pilihan.");
    return;
  }
  mode = next;
  loadBook();
  filters = { search: "", type: "", category: "" };
  dialog.close();
  closeMenu();
  if (location.hash !== "#ringkasan") location.hash = "ringkasan";
  render();
  notify(
    next === "personal"
      ? "Catatan pribadi dibuka."
      : "Contoh pencatatan dibuka.",
  );
}
function setMonth(v) {
  month = v;
  try {
    localStorage.setItem(prefix + "month." + mode, v);
  } catch {}
  render();
}
const page = () =>
  Object.hasOwn(pageIcons, location.hash.slice(1))
    ? location.hash.slice(1)
    : "ringkasan";
function amountLabel(e) {
  return (
    (e.type === "income" ? "+" : e.type === "expense" ? "−" : "") +
    money(e.amount)
  );
}
function categoryLabel(e) {
  const get = (id) => book.categories.find((c) => c.id === id);
  if (!e.category)
    return '<span class="cat-tag neutral"><i></i>Sesuai persentase</span>';
  const c = get(e.category),
    title = e.type === "transfer" ? c.name + " → " + get(e.to).name : c.name;
  return (
    '<span class="cat-tag" style="--cat:' +
    c.color +
    '"><i></i>' +
    esc(title) +
    "</span>"
  );
}
function entryIcon(e) {
  if (e.type === "transfer") return "exchange";
  if (e.type === "income")
    return /les|privat/i.test(e.name) ? "book" : "briefcase";
  if (/makan/i.test(e.name)) return "meal";
  if (/rumah|rusun|listrik|token/i.test(e.name)) return "home";
  return "bag";
}
function transactionTable(entries, recent = false) {
  if (!entries.length)
    return (
      '<div class="empty"><span>' +
      icon("list", 25) +
      "</span><strong>" +
      (recent
        ? "Belum ada transaksi bulan ini"
        : "Tidak ada transaksi yang cocok") +
      "</strong><p>" +
      (recent
        ? "Tambahkan transaksi pertama untuk melihat riwayat."
        : "Ubah filter atau tambahkan transaksi pada bulan ini.") +
      "</p></div>"
    );
  return (
    '<div class="table-scroll"><table><thead><tr><th>Transaksi</th><th>Kategori</th><th>Tanggal</th><th class="amount-col">Nominal</th><th class="row-action"><span class="sr">Aksi</span></th></tr></thead><tbody>' +
    entries
      .map(
        (e) =>
          '<tr><td><button class="tx-name" data-action="edit" data-id="' +
          esc(e.id) +
          '"><span class="tx-icon ' +
          e.type +
          '">' +
          icon(entryIcon(e), 17) +
          "</span><span>" +
          esc(e.name) +
          "<small>" +
          modes[e.type] +
          '<span class="mobile-date"> · ' +
          dateFor(e.date).toLocaleDateString("id-ID", {
            day: "numeric",
            month: "short",
          }) +
          "</span></small></span></button></td><td>" +
          categoryLabel(e) +
          '</td><td class="date-cell">' +
          dateFor(e.date).toLocaleDateString("id-ID", {
            day: "numeric",
            month: "short",
            year: "numeric",
          }) +
          '</td><td class="amount-col tx-amount ' +
          e.type +
          '">' +
          amountLabel(e) +
          '</td><td class="row-action"><button class="row-edit" data-action="edit" data-id="' +
          esc(e.id) +
          '" aria-label="Ubah ' +
          esc(e.name) +
          '">' +
          icon("edit", 15) +
          "</button></td></tr>",
      )
      .join("") +
    "</tbody></table></div>"
  );
}
function pageHead(label) {
  const p = page(),
    titles = {
      ringkasan: "Ringkasan keuangan",
      transaksi: "Riwayat transaksi",
      anggaran: "Anggaran bulanan",
    },
    sub = {
      ringkasan: "Lihat kondisi keuanganmu bulan ini.",
      transaksi: "Telusuri pemasukan, pengeluaran, dan perpindahan anggaran.",
      anggaran: "Atur pembagian pemasukan dan pantau sisa tiap kategori.",
    };
  return (
    '<div class="page-head"><div><h1>' +
    esc(label === defaultMenu.find(item => item.id === p).label ? titles[p] : label) +
    "</h1><p>" +
    sub[p] +
    '</p></div><div class="head-actions"><div class="picker-wrap"><button class="btn white" id="month-button" data-action="month" aria-expanded="false">' +
    icon("calendar", 16) +
    "<span>" +
    monthName(month) +
    "</span>" +
    icon("chevron", 14) +
    '</button><div class="month-picker" id="picker" hidden></div></div><button class="btn primary" data-action="' +
    (p === "anggaran" ? "plan" : "add") +
    '">' +
    icon(p === "anggaran" ? "sliders" : "plus", 17) +
    (p === "anggaran" ? "Edit kategori" : "Tambah transaksi") +
    "</button></div></div>"
  );
}
function sectionHead(title, subtitle, action = "") {
  return (
    '<div class="section-head"><div><h2>' +
    title +
    "</h2><p>" +
    subtitle +
    "</p></div>" +
    action +
    "</div>"
  );
}
function dashboard(s) {
  return (
    statCards(s) +
    '<div class="chart-panels"><section class="panel allocation">' +
    sectionHead(
      "Alokasi anggaran",
      "Porsi pemasukan per kategori.",
      '<button class="text-button" data-action="plan">' +
        icon("sliders", 14) +
        "Edit kategori</button>",
    ) +
    donut(s) +
    '</section><section class="panel cashflow">' +
    sectionHead("Arus kas", "Pemasukan dan pengeluaran per minggu.") +
    barChart(s, month) +
    '</section></div><section class="panel tx-panel">' +
    sectionHead(
      "Transaksi terbaru",
      "Aktivitas terakhir pada bulan ini.",
      '<a href="#transaksi" class="text-button">Lihat semua</a>',
    ) +
    transactionTable(s.entries.slice(0, 5), true) +
    "</section>"
  );
}
function filteredEntries(s) {
  const q = filters.search.trim().toLocaleLowerCase("id");
  return s.entries.filter(
    (e) =>
      (!filters.type || e.type === filters.type) &&
      (!filters.category ||
        e.category === filters.category ||
        e.to === filters.category) &&
      (!q || e.name.toLocaleLowerCase("id").includes(q)),
  );
}
function opt(value, label, selected = "") {
  return (
    '<option value="' +
    esc(value) +
    '"' +
    (value === selected ? " selected" : "") +
    ">" +
    esc(label) +
    "</option>"
  );
}
function transactions(s) {
  return (
    '<section class="panel history">' +
    sectionHead(
      "Daftar transaksi",
      "Pilih transaksi untuk melihat atau mengubah detailnya.",
      '<button type="button" class="text-button" data-action="plan">' + icon("edit",14) + 'Edit kategori</button>',
    ) +
    '<div class="filters"><label class="search-box">' +
    icon("search", 18) +
    '<input id="search" type="search" placeholder="Cari transaksi…" aria-label="Cari transaksi" value="' +
    esc(filters.search) +
    '"></label><select id="filter-type" aria-label="Filter jenis transaksi">' +
    opt("", "Semua jenis", filters.type) +
    Object.entries(modes)
      .map(([k, v]) => opt(k, v, filters.type))
      .join("") +
    '</select><select id="filter-category" aria-label="Filter kategori">' +
    opt("", "Semua kategori", filters.category) +
    book.categories.map((c) => opt(c.id, c.name, filters.category)).join("") +
    '</select></div><div id="results">' +
    transactionTable(filteredEntries(s)) +
    "</div></section>"
  );
}
function budget(s) {
  const categories = s.cats
    .map((c) => {
      const total = c.allocation + c.shift,
        used =
          total > 0
            ? Math.min(100, (c.spent / total) * 100)
            : c.spent
              ? 100
              : 0;
      return (
        '<article class="budget-card"><div class="budget-top"><span class="dot" style="--dot:' +
        c.color +
        '"></span><h3>' +
        esc(c.name) +
        '</h3><span class="percent-tag">' +
        pct(c.percent) +
        "</span></div><dl><div><dt>Alokasi pemasukan</dt><dd>" +
        money(c.allocation) +
        "</dd></div><div><dt>Pindah anggaran (neto)</dt><dd>" +
        (c.shift > 0 ? "+" : "") +
        money(c.shift) +
        "</dd></div><div><dt>Pengeluaran</dt><dd>" +
        money(c.spent) +
        '</dd></div></dl><div class="progress"><i style="width:' +
        used +
        "%;background:" +
        c.color +
        '"></i></div><div class="budget-rem"><span>Sisa anggaran</span><b class="' +
        (c.available < 0 ? "negative" : "") +
        '">' +
        money(c.available) +
        "</b></div></article>"
      );
    })
    .join("");
  return (
    '<section class="panel budget-section">' +
    sectionHead(
      "Kategori anggaran",
      "Persentase berlaku untuk pemasukan yang dibagi otomatis.",
      '<button class="text-button" data-action="transfer">' +
        icon("exchange", 15) +
        "Pindah anggaran</button>",
    ) +
    '<div class="budget-grid">' +
    categories +
    "</div></section>"
  );
}
function render() {
  const p = page(),
    s = summary(book, month);
  const menu = book.menu ?? defaultMenu;
  const label = menu.find(item => item.id === p).label;
  document.title = label + " · RuangSaku";
  $("#crumb").textContent = label;
  $("#example").innerHTML =
    "<i></i>" + (mode === "demo" ? "Data contoh" : "Catatan pribadi");
  $("#nav").innerHTML = menu
    .map(
      ({ id: k, label: v }) =>
        '<a href="#' +
        k +
        '" ' +
        (p === k ? 'class="active" aria-current="page"' : "") +
        ">" +
        icon(pageIcons[k], 19) +
        "<span>" + esc(v) + "</span>" +
        "</a>",
    )
    .join("");
  main.innerHTML =
    pageHead(label) +
    (!storeReady || damaged
      ? '<p class="notice">' +
        (damaged
          ? "Data lokal perlu dipulihkan melalui Kelola data."
          : "Penyimpanan browser tidak tersedia. Aktifkan untuk menyimpan catatan.") +
        "</p>"
      : "") +
    (p === "ringkasan"
      ? dashboard(s)
      : p === "transaksi"
        ? transactions(s)
        : budget(s));
}
function closeMenu() {
  document.body.classList.remove("menu-open");
  $("#shade").hidden = true;
}
function showModal(title, desc, html, wide = false) {
  dialog.classList.toggle("wide", wide);
  $("#dialog-body").innerHTML =
    '<div class="modal-head"><div><h2 id="modal-title">' +
    title +
    "</h2>" +
    (desc ? "<p>" + desc + "</p>" : "") +
    '</div><button type="button" class="icon-button close-btn" data-action="close" aria-label="Tutup">' +
    icon("close", 18) +
    "</button></div>" +
    html;
  dialog.setAttribute("aria-labelledby", "modal-title");
  if (!dialog.open) dialog.showModal();
}
const footer = (label) =>
  '<p class="form-error" id="error" role="alert"></p><div class="modal-footer"><button type="button" class="btn white" data-action="close">Batal</button><button class="btn primary" type="submit">' +
  label +
  "</button></div>";
const error = (msg) => {
  let e = $("#error");
  if (e) e.textContent = msg;
  else notify(msg);
};
function entryForm(id = "", type = "expense") {
  const old = book.entries.find((e) => e.id === id);
  entryDraft = old
    ? { ...old }
    : {
        id: uid(),
        type,
        amount: "",
        name: "",
        date: month === current ? today : month + "-01",
        category: type === "income" ? "" : book.categories[0].id,
        to: book.categories[1]?.id || "",
      };
  paintEntry(!!old);
}
function paintEntry(editing) {
  const e = entryDraft,
    cats = book.categories,
    isTransfer = e.type === "transfer",
    isIncome = e.type === "income";
  const types = Object.entries(modes).filter(([k]) =>
    isTransfer ? k === "transfer" : k !== "transfer",
  );
  const opts = (sel, exclude) =>
    cats
      .filter((c) => c.id !== exclude)
      .map((c) => opt(c.id, c.name, sel))
      .join("");
  const seg =
    '<div class="segmented">' +
    types
      .map(
        ([k, v]) =>
          '<button type="button" data-type="' +
          k +
          '" class="' +
          (k === e.type ? "selected " + k : "") +
          '" aria-pressed="' +
          (k === e.type) +
          '">' +
          icon(
            k === "expense" ? "up" : k === "income" ? "down" : "exchange",
            15,
          ) +
          v +
          "</button>",
      )
      .join("") +
    "</div>";
  const html =
    '<form id="entry-form">' +
    seg +
    '<label>Nominal<div class="money-input"><span>Rp</span><input name="amount" aria-label="Nominal dalam rupiah" type="text" inputmode="numeric" required autocomplete="off" placeholder="0" value="' +
    (e.amount ? new Intl.NumberFormat("id-ID").format(e.amount) : "") +
    '"></div></label><label>Keterangan<input name="name" required maxlength="120" placeholder="' +
    (isIncome
      ? "Mis. Gaji bulanan"
      : isTransfer
        ? "Mis. Talangi kebutuhan"
        : "Mis. Belanja bulanan") +
    '" value="' +
    esc(e.name) +
    '"></label><div class="form-grid"><label>Tanggal<input type="date" name="date" required value="' +
    e.date +
    '"></label><div class="category-field"><div class="category-field-head"><label for="entry-category">' +
    (isTransfer ? "Dari kategori" : isIncome ? "Pembagian dana" : "Kategori") +
    '</label><button type="button" class="edit-category-link" data-action="entry-categories">' +
    icon("edit",13) + 'Edit kategori</button></div><select id="entry-category" name="category">' +
    (isIncome ? opt("", "Sesuai persentase", e.category) : "") +
    opts(e.category) +
    "</select></div></div>" +
    (isTransfer
      ? '<label>Ke kategori<select name="to" required>' +
        opts(e.to, e.category) +
        "</select></label>"
      : "") +
    (isIncome
      ? '<p class="form-hint">' +
        icon("info", 15) +
        "Pilih satu kategori untuk menyimpan seluruh pemasukan ke pos tersebut.</p>"
      : "") +
    (editing
      ? '<button class="delete-link" type="button" data-action="delete" data-id="' +
        e.id +
        '">' +
        icon("trash", 14) +
        "Hapus transaksi</button>"
      : "") +
    footer(editing ? "Simpan perubahan" : "Simpan transaksi") +
    "</form>";
  showModal(
    editing
      ? "Ubah transaksi"
      : isTransfer
        ? "Pindah anggaran"
        : "Tambah transaksi",
    mode === "demo" ? "Pencatatan di dompet contoh." : "",
    html,
  );
}
function captureEntry() {
  const f = new FormData($("#entry-form"));
  entryDraft.name = String(f.get("name") || "").trim();
  entryDraft.amount = Number(String(f.get("amount") || "").replaceAll(".", ""));
  entryDraft.date = String(f.get("date") || "");
  entryDraft.category = String(f.get("category") || "");
  entryDraft.to = String(f.get("to") || "");
}
function editPlan(fromEntry = false) {
  planMonth = month;
  suspendedEntry = null;
  if (fromEntry) {
    const form = $("#entry-form");
    planMonth = form.elements.date.value.slice(0, 7) || month;
    // Keep the actual inputs, including a partially typed amount or description.
    suspendedEntry = document.createDocumentFragment();
    suspendedEntry.append(...$("#dialog-body").childNodes);
  }
  draftPlan = planFor(book, planMonth).map((c) => ({ ...c }));
  paintPlan();
}
function returnFromPlan(saved = false) {
  if (!suspendedEntry) {
    dialog.close();
    return;
  }
  $("#dialog-body").replaceChildren(suspendedEntry);
  suspendedEntry = null;
  const form = $("#entry-form");
  const {category, to} = form.elements;
  if (saved) {
    const wasCategory = category.value;
    const wasTo = to?.value;
    const isIncome = entryDraft.type === "income";
    category.innerHTML = (isIncome ? opt("", "Sesuai persentase", wasCategory) : "")
      + book.categories.map(c => opt(c.id,c.name,wasCategory)).join("");
    if (to) {
      to.innerHTML = book.categories.filter(c => c.id !== category.value)
        .map(c => opt(c.id,c.name,wasTo)).join("");
    }
  }
  category.focus();
}
function dismissEditor() {
  if ($("#plan-form") && suspendedEntry) returnFromPlan();
  else dialog.close();
}
function canRemove(c) {
  if (suspendedEntry && entryDraft.type === "transfer" && draftPlan.length <= 2) return false;
  const origin = book.categories.find((x) => x.id === c.id);
  return (
    !origin ||
    (!origin.percent &&
      !book.entries.some((e) => e.category === c.id || e.to === c.id) &&
      !Object.values(book.plans).some((p) => p[c.id] > 0))
  );
}
function paintPlan() {
  const rows = draftPlan
    .map(
      (c) =>
        '<div class="plan-row" data-id="' +
        c.id +
        '"><input class="category-color" type="color" name="color" aria-label="Warna kategori" title="Ubah warna kategori" value="' +
        c.color +
        '"><input name="catname" aria-label="Nama kategori" value="' +
        esc(c.name) +
        '" required maxlength="45" placeholder="Nama kategori"><div class="rate"><input name="rate" aria-label="Persentase kategori" type="number" min="0" max="100" step=".01" required value="' +
        c.percent +
        '"><span>%</span></div>' +
        (canRemove(c)
          ? '<button class="icon-button" data-action="remove-cat" type="button" data-id="' +
            c.id +
            '" aria-label="Hapus kategori">' +
            icon("trash", 15) +
            "</button>"
          : '<span class="spacer"></span>') +
        "</div>",
    )
    .join("");
  showModal(
    "Edit kategori",
    "Nama dan warna berlaku di semua menu. Persentase berlaku mulai " + monthName(planMonth) + ".",
    '<form id="plan-form"><div class="plan-labels"><span>Kategori</span><span>Persentase</span></div><div id="plan-rows">' +
      rows +
      '</div><button class="text-button add-cat" type="button" data-action="add-cat">' +
      icon("plus", 15) +
      'Tambah kategori</button><div class="plan-total"><span>Total pembagian</span><strong id="plan-total"></strong></div><p class="form-hint">Total harus 100%. Kategori dengan porsi 0% tetap dapat menerima pemasukan langsung.</p>' +
      footer("Simpan kategori") +
      "</form>",
  );
  updatePlanTotal();
}
function collectPlan() {
  for (const row of document.querySelectorAll(".plan-row")) {
    const c = draftPlan.find((x) => x.id === row.dataset.id);
    c.color = row.querySelector("[name=color]").value;
    c.name = row.querySelector("[name=catname]").value;
    c.percent = Number(row.querySelector("[name=rate]").value);
  }
}
function updatePlanTotal() {
  collectPlan();
  const sum =
    draftPlan.reduce((a, c) => a + Math.round(c.percent * 100), 0) / 100;
  $("#plan-total").textContent =
    new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(sum) +
    "%";
  $("#plan-total").classList.toggle("negative", sum !== 100);
}
function paintMenuEditor(items) {
  const rows = items.map(({id,label}, i) => {
    const original = defaultMenu.find(item => item.id === id).label;
    return `<div class="menu-row" data-id="${id}"><label>${original}<input name="menulabel" value="${esc(label)}" maxlength="32" required></label>
      <div class="order-buttons">
        <button type="button" class="icon-button move-up" data-action="move-up" aria-label="Naikkan menu ${original}" ${i === 0 ? "disabled" : ""}>${icon("chevron",17)}</button>
        <button type="button" class="icon-button" data-action="move-down" aria-label="Turunkan menu ${original}" ${i === items.length-1 ? "disabled" : ""}>${icon("chevron",17)}</button>
      </div></div>`;
  }).join("");
  showModal("Atur menu","Ganti nama dan urutan menu untuk dompet ini.",
    '<form id="menu-form">'+rows+'<button class="text-button" type="button" data-action="reset-menu">Gunakan menu bawaan</button>'+footer("Simpan menu")+"</form>");
}
function menuValues() {
  return Array.from(document.querySelectorAll(".menu-row"), row => ({
    id: row.dataset.id, label: row.querySelector("input").value.trim()
  }));
}
function dataModal() {
  const personal = mode === "personal";
  const box =
    '<div class="data-mode">' +
    icon(personal ? "shield" : "copy", 22) +
    "<div><b>" +
    (personal ? "Catatan pribadi" : "Anda sedang melihat data contoh") +
    "</b><p>" +
    (personal
      ? "Transaksi disimpan di browser pada perangkat ini. Unduh cadangan untuk memindahkan data."
      : "Contoh memakai pembagian gaji 50:50 dan pemasukan les terpisah. Buka dompet pribadi untuk mencatat dari saldo nol.") +
    "</p></div></div>";
  const actions =
    '<button class="btn primary full" data-action="' +
    (personal ? "demo" : "personal") +
    '">' +
    (personal ? "Lihat dompet contoh" : "Buka catatan pribadi") +
    '</button><div class="backup-tools"><h3>Cadangan ' +
    (personal ? "pribadi" : "contoh") +
    '</h3><button class="data-item" data-action="export">' +
    icon("inbox", 18) +
    'Unduh cadangan JSON</button><button class="data-item" data-action="import">' +
    icon("outbox", 18) +
    'Pulihkan dari cadangan</button><input type="file" id="import-file" hidden accept=".json,application/json"></div><p class="form-error" id="error" role="alert"></p>';
  showModal("Kelola data", "", box + actions);
}
function openPicker() {
  const el = $("#picker");
  el.hidden = false;
  $("#month-button").setAttribute("aria-expanded", "true");
  el.innerHTML =
    '<div class="picker-year"><button class="icon-button" data-action="prevyear" aria-label="Tahun sebelumnya">' +
    icon("left", 15) +
    "</button><b>" +
    pickerYear +
    '</b><button class="icon-button" data-action="nextyear" aria-label="Tahun berikutnya">' +
    icon("right", 15) +
    '</button></div><div class="month-grid">' +
    Array.from({ length: 12 }, (_, i) => {
      const val = pickerYear + "-" + String(i + 1).padStart(2, "0");
      return (
        '<button data-month="' +
        val +
        '" class="' +
        (val === month ? "picked" : "") +
        '">' +
        new Date(pickerYear, i, 1).toLocaleDateString("id-ID", {
          month: "short",
        }) +
        "</button>"
      );
    }).join("") +
    '</div><button data-month="' +
    current +
    '" class="this-month">Bulan ini</button>';
}
function closePicker() {
  const el = $("#picker");
  if (el) {
    el.hidden = true;
    $("#month-button").setAttribute("aria-expanded", "false");
  }
}
let restoreBook;
document.addEventListener("click", (ev) => {
  const t = ev.target.closest("button,a"),
    a = t?.dataset.action;
  if (!ev.target.closest(".picker-wrap")) closePicker();
  if (ev.target === $("#shade") || ev.target.closest("#nav a,.brand"))
    closeMenu();
  if (ev.target === dialog) {
    const r = dialog.getBoundingClientRect();
    if (
      ev.clientX < r.left ||
      ev.clientX > r.right ||
      ev.clientY < r.top ||
      ev.clientY > r.bottom
    )
      dismissEditor();
  }
  if (!t) return;
  if (t.dataset.month) {
    setMonth(t.dataset.month);
    $("#month-button").focus();
    return;
  }
  if (t.dataset.week !== undefined) {
    const i = +t.dataset.week,
      week = summary(book, month).entries.filter(
        (e) => Math.floor((+e.date.slice(-2) - 1) / 7) === i,
      );
    showModal(
      "Minggu " + (i + 1),
      "Tanggal " +
        (i * 7 + 1) +
        "–" +
        Math.min(
          i * 7 + 7,
          new Date(+month.slice(0, 4), +month.slice(5), 0).getDate(),
        ) +
        " " +
        monthName(month),
      '<div class="week-details">' +
        ["income", "expense"]
          .map(
            (k) =>
              "<div><span>" +
              modes[k] +
              "</span><b>" +
              money(
                week
                  .filter((e) => e.type === k)
                  .reduce((n, e) => n + e.amount, 0),
              ) +
              "</b></div>",
          )
          .join("") +
        "</div>",
    );
    return;
  }
  if (t.dataset.type) {
    if (entryDraft.type === t.dataset.type) return;
    captureEntry();
    entryDraft.type = t.dataset.type;
    entryDraft.category =
      entryDraft.type === "income" ? "" : book.categories[0].id;
    entryDraft.to = "";
    paintEntry(book.entries.some((e) => e.id === entryDraft.id));
    return;
  }
  switch (a) {
    case "menu":
      document.body.classList.add("menu-open");
      $("#shade").hidden = false;
      break;
    case "month":
      if ($("#picker").hidden) {
        pickerYear = +month.slice(0, 4);
        openPicker();
      } else closePicker();
      break;
    case "prevyear":
      pickerYear = Math.max(1000, pickerYear - 1);
      openPicker();
      break;
    case "nextyear":
      pickerYear = Math.min(9999, pickerYear + 1);
      openPicker();
      break;
    case "add":
      entryForm();
      break;
    case "edit":
      entryForm(t.dataset.id);
      break;
    case "transfer":
      if (book.categories.length < 2) {
        notify("Tambahkan kategori kedua untuk memindahkan anggaran.");
        break;
      }
      entryForm("", "transfer");
      break;
    case "entry-categories":
      editPlan(true);
      break;
    case "custom-menu":
      closeMenu();
      paintMenuEditor(book.menu ?? defaultMenu);
      break;
    case "reset-menu":
      paintMenuEditor(defaultMenu);
      break;
    case "move-up":
    case "move-down": {
      const items = menuValues();
      const id = t.closest(".menu-row").dataset.id;
      const i = items.findIndex(item => item.id === id);
      const other = i + (a === "move-up" ? -1 : 1);
      if (other >= 0 && other < items.length) {
        [items[i],items[other]] = [items[other],items[i]];
        paintMenuEditor(items);
        document.querySelector('.menu-row[data-id="'+id+'"] input').focus();
      }
      break;
    }
    case "close":
      dismissEditor();
      break;
    case "plan":
      editPlan();
      break;
    case "add-cat":
      collectPlan();
      draftPlan.push({
        id: uid(),
        name: "",
        percent: 0,
        color: PALETTE[draftPlan.length % PALETTE.length],
      });
      paintPlan();
      document.querySelector(".plan-row:last-child [name=catname]").focus();
      break;
    case "remove-cat":
      collectPlan();
      draftPlan = draftPlan.filter((c) => c.id !== t.dataset.id);
      paintPlan();
      break;
    case "delete": {
      const e = book.entries.find((x) => x.id === t.dataset.id);
      showModal(
        "Hapus transaksi?",
        "",
        '<p class="confirm-copy">“' +
          esc(e.name) +
          "” senilai " +
          money(e.amount) +
          " akan dihapus dari catatan " +
          (mode === "demo" ? "contoh" : "pribadi") +
          '.</p><div class="modal-footer"><button class="btn white" data-action="edit" data-id="' +
          e.id +
          '">Kembali</button><button class="btn danger" data-action="confirm-delete" data-id="' +
          e.id +
          '">Hapus transaksi</button></div>',
      );
      break;
    }
    case "confirm-delete":
      try {
        persist({
          ...book,
          entries: book.entries.filter((e) => e.id !== t.dataset.id),
        });
        dialog.close();
        render();
        notify("Transaksi dihapus.");
      } catch (e) {
        error(e.message);
      }
      break;
    case "data":
      closeMenu();
      dataModal();
      break;
    case "demo":
    case "personal":
      changeMode(a);
      break;
    case "export": {
      if (damaged) {
        error("Pulihkan data yang rusak sebelum mengunduh cadangan.");
        break;
      }
      const url = URL.createObjectURL(
        new Blob([JSON.stringify(book, null, 2)], { type: "application/json" }),
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = "ruangsaku-" + mode + "-" + today + ".json";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      break;
    }
    case "import":
      $("#import-file").click();
      break;
    case "confirm-import":
      try {
        persist(restoreBook, { restore: true });
        restoreBook = null;
        dialog.close();
        render();
        notify("Cadangan berhasil dipulihkan.");
      } catch (e) {
        error(e.message);
      }
      break;
  }
});
document.addEventListener("input", (ev) => {
  const t = ev.target;
  if (t.id === "search") {
    filters.search = t.value;
    $("#results").innerHTML = transactionTable(
      filteredEntries(summary(book, month)),
    );
  }
  if (t.name === "rate") updatePlanTotal();
  if (t.name === "amount") {
    const digits = t.value.replaceAll(".", "").trim();
    const valid = /^[0-9]{0,12}$/.test(digits);
    t.setCustomValidity(
      valid ? "" : "Masukkan nominal rupiah bulat, maksimal 12 digit.",
    );
    if (valid)
      t.value = digits
        ? new Intl.NumberFormat("id-ID").format(Number(digits))
        : "";
  }
});
document.addEventListener("change", async (ev) => {
  const t = ev.target;
  if (t.id === "filter-type" || t.id === "filter-category") {
    filters[t.id === "filter-type" ? "type" : "category"] = t.value;
    $("#results").innerHTML = transactionTable(
      filteredEntries(summary(book, month)),
    );
  }
  if (t.name === "category" && entryDraft?.type === "transfer") {
    captureEntry();
    if (entryDraft.to === entryDraft.category)
      entryDraft.to =
        book.categories.find((c) => c.id !== entryDraft.category)?.id || "";
    paintEntry(book.entries.some((e) => e.id === entryDraft.id));
  }
  if (t.id === "import-file" && t.files[0]) {
    try {
      if (t.files[0].size > 7500000)
        throw Error("Ukuran cadangan maksimal 7,5 MB.");
      restoreBook = validateBook(JSON.parse(await t.files[0].text()));
      showModal(
        "Pulihkan cadangan?",
        "",
        '<p class="confirm-copy">Cadangan berisi ' +
          restoreBook.entries.length +
          " transaksi dan " +
          restoreBook.categories.length +
          " kategori. Data ini akan menggantikan isi dompet " +
          (mode === "demo" ? "contoh" : "pribadi") +
          '.</p><p id="error" class="form-error" role="alert"></p><div class="modal-footer"><button class="btn white" data-action="data">Batal</button><button class="btn primary" data-action="confirm-import">Pulihkan data</button></div>',
      );
    } catch (e) {
      error(
        e instanceof SyntaxError
          ? "Berkas bukan cadangan JSON yang valid."
          : e.message,
      );
      t.value = "";
    }
  }
});
document.addEventListener("submit", (ev) => {
  ev.preventDefault();
  try {
    if (ev.target.id === "entry-form") {
      captureEntry();
      const e = entryDraft;
      if (!e.name) throw Error("Isi keterangan transaksi.");
      if (!Number.isSafeInteger(e.amount) || e.amount <= 0)
        throw Error("Isi nominal lebih dari Rp0.");
      const editing = book.entries.some((x) => x.id === e.id),
        next = structuredClone(book);
      if (editing)
        next.entries[next.entries.findIndex((x) => x.id === e.id)] = { ...e };
      else next.entries.push({ ...e });
      persist(next);
      dialog.close();
      setMonth(e.date.slice(0, 7));
      notify(
        "Transaksi tersimpan di dompet " +
          (mode === "demo" ? "contoh." : "pribadi."),
      );
    }
    if (ev.target.id === "plan-form") {
      collectPlan();
      if (
        draftPlan.reduce((n, c) => n + Math.round(c.percent * 100), 0) !== 10000
      )
        throw Error("Sesuaikan persentase hingga totalnya 100%.");
      const names = draftPlan.map((c) => c.name.trim().toLocaleLowerCase("id"));
      if (names.includes("") || new Set(names).size !== names.length)
        throw Error("Gunakan nama yang berbeda untuk setiap kategori.");
      const next = structuredClone(book);
      next.categories = draftPlan.map((c) => ({
        ...c,
        name: c.name.trim(),
        percent: book.categories.find((x) => x.id === c.id)?.percent || 0,
      }));
      const remaining = new Set(next.categories.map((c) => c.id));
      for (const plan of Object.values(next.plans))
        for (const id of Object.keys(plan))
          if (!remaining.has(id)) delete plan[id];
      const priorRates = new Map(planFor(book, planMonth).map(c => [c.id,c.percent]));
      if (draftPlan.some(c => c.percent !== (priorRates.get(c.id) ?? 0))) {
        next.plans[planMonth] = Object.fromEntries(draftPlan.map(c => [c.id,c.percent]));
      }
      persist(next);
      if (filters.category && !remaining.has(filters.category)) filters.category = "";
      render();
      returnFromPlan(true);
      notify("Kategori tersimpan.");
    }
    if (ev.target.id === "menu-form") {
      const menu = menuValues();
      validateMenu(menu);
      persist({...book,menu});
      dialog.close();
      render();
      notify("Menu tersimpan.");
    }
  } catch (e) {
    error(
      e.name === "QuotaExceededError"
        ? "Penyimpanan penuh. Unduh cadangan melalui Kelola data."
        : e.message,
    );
  }
});
dialog.addEventListener("cancel", e => {
  if ($("#plan-form") && suspendedEntry) {
    e.preventDefault();
    returnFromPlan();
  }
});
window.addEventListener("hashchange", () => {
  closeMenu();
  render();
  window.scrollTo(0, 0);
});
window.addEventListener("storage", (e) => {
  if (!e.key || e.key === prefix + mode || e.key === prefix + "mode") {
    if (dialog.open) dialog.close();
    mode = read("mode") === "personal" ? "personal" : "demo";
    loadBook();
    render();
    notify("Catatan diperbarui dari tab lain.");
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closePicker();
    closeMenu();
  }
});
document
  .querySelectorAll("[data-icon]")
  .forEach(
    (el) =>
      (el.innerHTML = icon(
        el.dataset.icon,
        el.classList.contains("desktop-icon") ? 15 : 19,
      )),
  );
render();
