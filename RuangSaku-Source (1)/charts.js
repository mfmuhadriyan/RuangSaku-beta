import { money, pct } from "./model.js";
import { icon } from "./icons.js";
export const esc = (v) =>
  String(v).replace(
    /[&<>"']/g,
    (ch) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        ch
      ],
  );
// Banknote engraving on the balance card.
export function engraving() {
  let paths = "";
  for (let i = 0; i < 37; i++) {
    const points = [];
    for (let t = 0; t <= 240; t++) {
      const a = (2 * Math.PI * t) / 240,
        r = (59 + 1.28 * i) * (1 + 0.17 * Math.cos(3 * a + 0.09 * i));
      points.push(
        (115 + Math.cos(a) * r * 0.92).toFixed(1) +
          " " +
          (104 + Math.sin(a) * r * 0.77).toFixed(1),
      );
    }
    paths += '<path d="M' + points.join("L") + 'Z"/>';
  }
  return (
    '<svg class="engraving" aria-hidden="true" viewBox="0 0 230 220" fill="none" stroke="currentColor" stroke-width=".71">' +
    paths +
    "</svg>"
  );
}
export function donut(s) {
  const circle = 2 * Math.PI * 67,
    total = s.income;
  let start = 0;
  const slices = s.cats
    .filter((c) => c.allocation > 0)
    .map((c) => {
      const share = c.allocation / total,
        len = share * circle,
        gap = share === 1 ? 0 : Math.min(2.5, len * 0.2);
      const path =
        '<circle cx="85" cy="85" r="67" fill="none" stroke="' +
        c.color +
        '" stroke-width="24" stroke-dasharray="' +
        (len - gap) +
        " " +
        (circle - len + gap) +
        '" stroke-dashoffset="' +
        -start +
        '" transform="rotate(-90 85 85)"><title>' +
        esc(c.name) +
        " · " +
        money(c.allocation) +
        "</title></circle>";
      start += len;
      return path;
    })
    .join("");
  const rows = s.cats
    .map(
      (c) =>
        '<div class="legend-row"><span class="dot" style="--dot:' +
        c.color +
        '"></span><div><strong>' +
        esc(c.name) +
        "</strong><small>" +
        money(c.allocation) +
        "</small></div><b>" +
        pct(total ? (c.allocation / total) * 100 : 0) +
        "</b></div>",
    )
    .join("");
  return (
    '<div class="donut-layout"><div class="donut"><svg role="img" aria-label="Alokasi pemasukan menurut kategori" viewBox="0 0 170 170"><circle cx="85" cy="85" r="67" stroke="#e9ece4" stroke-width="24" fill="none"/>' +
    slices +
    '</svg><div class="donut-mid"><b>' +
    s.cats.length +
    '</b><span>Kategori</span></div></div><div class="legend-list">' +
    rows +
    "</div></div>"
  );
}
function compact(n) {
  if (n >= 1000000)
    return (
      Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(
        n / 1000000,
      ) + " jt"
    );
  if (n >= 1000)
    return (
      Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 }).format(
        n / 1000,
      ) + " rb"
    );
  return String(n);
}
export function barChart(s, month) {
  const last = new Date(+month.slice(0, 4), +month.slice(5), 0).getDate(),
    groups = Array.from({ length: Math.ceil(last / 7) }, () => ({
      income: 0,
      expense: 0,
    }));
  for (const e of s.entries)
    if (e.type !== "transfer")
      groups[Math.floor((+e.date.slice(-2) - 1) / 7)][e.type] += e.amount;
  const max = Math.max(1, ...groups.flatMap((g) => [g.income, g.expense]));
  const mag = 10 ** Math.floor(Math.log10(max / 3));
  const tick = Math.max(
    1,
    [1, 2, 2.5, 5, 10].find((n) => n * mag >= max / 3) * mag,
  );
  const ceiling = 3 * tick;
  const grid = Array.from(
    { length: 4 },
    (_, i) =>
      '<div class="gridline" style="bottom:' +
      (i / 3) * 100 +
      '%"><small>' +
      compact(Math.round((ceiling * i) / 3)) +
      "</small></div>",
  ).join("");
  const bars = groups
    .map(
      (g, i) =>
        '<button type="button" class="bar-group" data-week="' +
        i +
        '" aria-label="Minggu ' +
        (i + 1) +
        ", pemasukan " +
        money(g.income) +
        ", pengeluaran " +
        money(g.expense) +
        '"><span class="bar in" style="height:' +
        (g.income / ceiling) * 100 +
        '%"></span><span class="bar out" style="height:' +
        (g.expense / ceiling) * 100 +
        '%"></span><span class="xlab">M' +
        (i + 1) +
        "</span></button>",
    )
    .join("");
  return (
    '<div class="bar-chart"><div class="chart-grid">' +
    grid +
    '<div class="bars">' +
    bars +
    '</div></div></div><div class="chart-keys"><span><i class="dot" style="--dot:#5b8466"></i>Pemasukan</span><span><i class="dot" style="--dot:#e3ad80"></i>Pengeluaran</span></div>'
  );
}
export function statCards(s) {
  const items = [
    [
      "balance",
      "wallet",
      "Saldo bulan ini",
      s.balance,
      "Pemasukan dikurangi pengeluaran",
    ],
    [
      "income",
      "down",
      "Pemasukan",
      s.income,
      s.entries.filter((e) => e.type === "income").length + " transaksi masuk",
    ],
    [
      "expense",
      "up",
      "Pengeluaran",
      s.expense,
      s.entries.filter((e) => e.type === "expense").length +
        " transaksi keluar",
    ],
  ];
  return (
    '<section class="stats" aria-label="Ringkasan saldo">' +
    items
      .map(
        ([cl, ic, label, val, foot]) =>
          '<article class="stat ' +
          cl +
          '">' +
          (cl === "balance" ? engraving() : "") +
          '<div class="stat-label"><span class="stat-icon">' +
          icon(ic, 18) +
          "</span><span>" +
          label +
          '</span></div><div class="stat-amount">' +
          money(val) +
          '</div><div class="stat-foot">' +
          foot +
          "</div></article>",
      )
      .join("") +
    "</section>"
  );
}
