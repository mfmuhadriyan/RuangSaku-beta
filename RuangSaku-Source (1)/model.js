export const PALETTE = [
  "#376950",
  "#b8c996",
  "#e5af71",
  "#85aeb4",
  "#b895b8",
  "#c99989",
  "#93a4c5",
  "#adab7e",
];
export const uid = () => crypto.randomUUID();
export const idDate = (d) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
export const dateFor = (s) => new Date(s + "T12:00:00");
export const monthName = (s) =>
  dateFor(s + "-01").toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });
export const money = (n) =>
  (n < 0 ? "−Rp" : "Rp") + new Intl.NumberFormat("id-ID").format(Math.abs(n));
export const pct = (n) =>
  new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 }).format(n) + "%";
export const modes = {
  income: "Pemasukan",
  expense: "Pengeluaran",
  transfer: "Pindah anggaran",
};
export const defaultMenu = [
  {id: "ringkasan", label: "Ringkasan"},
  {id: "transaksi", label: "Transaksi"},
  {id: "anggaran", label: "Anggaran"},
];

export function validateMenu(menu) {
  if (!Array.isArray(menu) || menu.length !== defaultMenu.length)
    throw Error("Susunan menu tidak valid.");
  const ids = new Set(), labels = new Set();
  for (const item of menu) {
    if (!item || !defaultMenu.some(page => page.id === item.id) || ids.has(item.id))
      throw Error("Setiap halaman harus muncul satu kali.");
    if (typeof item.label !== "string" || !item.label.trim() || item.label.length > 32)
      throw Error("Isi nama setiap menu dengan 1–32 karakter.");
    const label = item.label.trim().toLocaleLowerCase("id");
    if (labels.has(label)) throw Error("Gunakan nama yang berbeda untuk setiap menu.");
    ids.add(item.id);
    labels.add(label);
  }
}
export const initialCats = () => [
  { id: "daily", name: "Kebutuhan", percent: 50, color: PALETTE[0] },
  { id: "save", name: "Tabungan utama", percent: 50, color: PALETTE[1] },
  { id: "extra", name: "Tabungan tambahan", percent: 0, color: PALETTE[2] },
];
export const newBook = () => ({
  version: 1,
  categories: initialCats(),
  plans: {},
  entries: [],
});
export function exampleBook(now) {
  const b = newBook(),
    period = idDate(new Date(now.getFullYear(), now.getMonth() - 1, 1)).slice(
      0,
      7,
    );
  const add = (d, type, name, amount, category = "", to = "") =>
    b.entries.push({
      id: uid(),
      date: period + "-" + String(d).padStart(2, "0"),
      type,
      name,
      amount,
      category,
      to,
    });
  add(1, "income", "Gaji pertama", 2205000);
  add(3, "expense", "Belanja bulanan", 433000, "daily");
  add(6, "expense", "Kirim untuk Mama", 350000, "daily");
  add(8, "expense", "Token listrik rumah", 100000, "daily");
  add(12, "expense", "Token listrik rusun", 100000, "daily");
  add(15, "income", "Gaji kedua", 2205000);
  add(18, "expense", "Bensin motor", 320000, "daily");
  add(21, "expense", "Iuran rusun", 130000, "daily");
  add(23, "income", "Les olimpiade", 875000, "extra");
  add(26, "income", "Les privat", 220000, "extra");
  add(27, "expense", "Makan harian", 1200000, "daily");
  add(28, "transfer", "Talangi kebutuhan", 428000, "save", "daily");
  return { book: b, period };
}
// Plans are effective from their month onward. An edit dated later keeps earlier allocations intact.
export function planFor(book, month) {
  const effective = Object.keys(book.plans)
    .filter((key) => key <= month)
    .sort()
    .at(-1);
  const rates = effective ? book.plans[effective] : null;
  return book.categories.map((c) => ({
    ...c,
    percent: rates ? (rates[c.id] ?? 0) : c.percent,
  }));
}
export function summary(book, month) {
  const entries = book.entries
    .filter((e) => e.date.startsWith(month))
    .reverse()
    .sort((a, b) => b.date.localeCompare(a.date));
  const cats = planFor(book, month).map((c) => ({
    ...c,
    allocation: 0,
    spent: 0,
    shift: 0,
  }));
  const byId = Object.fromEntries(cats.map((c) => [c.id, c]));
  let income = 0,
    expense = 0,
    pool = 0;
  for (const e of entries) {
    if (e.type === "income") {
      income += e.amount;
      if (e.category) byId[e.category].allocation += e.amount;
      else pool += e.amount;
    }
    if (e.type === "expense") {
      expense += e.amount;
      byId[e.category].spent += e.amount;
    }
    if (e.type === "transfer") {
      byId[e.category].shift -= e.amount;
      byId[e.to].shift += e.amount;
    }
  }
  // Distribute leftover whole rupiah by largest remainder so allocations sum to the pool.
  const parts = cats.map((c, i) => {
    const raw = (pool * Math.round(c.percent * 100)) / 10000;
    return { i, base: Math.floor(raw), fraction: raw - Math.floor(raw) };
  });
  let rest = pool - parts.reduce((n, p) => n + p.base, 0);
  parts
    .sort((a, b) => b.fraction - a.fraction)
    .forEach((part, index) => {
      cats[part.i].allocation += part.base + (index < rest ? 1 : 0);
    });
  for (const c of cats) {
    c.available = c.allocation + c.shift - c.spent;
  }
  return { entries, cats, income, expense, balance: income - expense, pool };
}
const validMonth = (m) => /^\d{4}-(0[1-9]|1[012])$/.test(m);
export function validateBook(b) {
  if (
    !b ||
    b.version !== 1 ||
    !Array.isArray(b.entries) ||
    !Array.isArray(b.categories) ||
    !b.categories.length ||
    !b.plans ||
    Array.isArray(b.plans) ||
    typeof b.plans !== "object"
  )
    throw Error("Format cadangan tidak dikenali.");
  if (b.menu !== undefined) validateMenu(b.menu);
  const ids = new Set(),
    entries = new Set();
  const validRate = (n) =>
    Number.isFinite(n) &&
    n >= 0 &&
    n <= 100 &&
    Math.abs(n * 100 - Math.round(n * 100)) < 1e-7;
  const validName = (n) =>
    typeof n === "string" && n.trim().length > 0 && n.length <= 120;
  const validId = (id) =>
    typeof id === "string" &&
    /^[a-zA-Z0-9_-]{1,70}$/.test(id) &&
    !Object.hasOwn(Object.prototype, id);
  for (const c of b.categories) {
    if (
      !validId(c.id) ||
      ids.has(c.id) ||
      !validName(c.name) ||
      !validRate(c.percent) ||
      !/^#[0-9a-f]{6}$/i.test(c.color)
    )
      throw Error("Data kategori tidak valid.");
    ids.add(c.id);
  }
  const totalOk = (rs) =>
    rs.reduce((a, v) => a + Math.round(v * 100), 0) === 10000;
  if (!totalOk(b.categories.map((c) => c.percent)))
    throw Error("Total persentase harus 100%.");
  for (const [month, rates] of Object.entries(b.plans)) {
    if (
      !validMonth(month) ||
      !rates ||
      typeof rates !== "object" ||
      Array.isArray(rates) ||
      Object.keys(rates).some((k) => !ids.has(k)) ||
      Object.values(rates).some((n) => !validRate(n)) ||
      !totalOk(Object.values(rates))
    )
      throw Error("Pembagian anggaran tidak valid.");
  }
  for (const e of b.entries) {
    if (
      !validId(e.id) ||
      entries.has(e.id) ||
      !validName(e.name) ||
      !Object.hasOwn(modes, e.type) ||
      !Number.isSafeInteger(e.amount) ||
      e.amount <= 0 ||
      e.amount > 999999999999 ||
      !/^\d{4}-\d{2}-\d{2}$/.test(e.date) ||
      idDate(dateFor(e.date)) !== e.date
    )
      throw Error("Data transaksi tidak valid.");
    if ((e.type !== "income" || e.category !== "") && !ids.has(e.category))
      throw Error("Kategori transaksi tidak ditemukan.");
    if (e.type === "transfer" && (!ids.has(e.to) || e.to === e.category))
      throw Error("Tujuan pemindahan anggaran tidak valid.");
    entries.add(e.id);
  }
  if (!Number.isSafeInteger(b.entries.reduce((a, e) => a + e.amount, 0)))
    throw Error("Total nominal terlalu besar.");
  return b;
}
