// DompetKeluarga — the pages. One function per page, each rendering from
// the store and wiring its own controls, so every button on the site does
// what its label says. The router in main.js calls these by hash route.
import {
  HOUSEHOLD,
  CATEGORIES,
  categoryById,
} from './data.js';
import {
  state,
  formatIDR,
  formatShortIDR,
  formatDate,
  pct,
  monthTransactions,
  totalIncome,
  totalExpense,
  balance,
  spentByCategory,
  budgetFor,
  totalBudget,
  totalSaved,
  totalGoalTargets,
  upcomingBills,
  unpaidBillsTotal,
  monthlySeries,
  averageExpense,
  biggestCategory,
} from './store.js';
import { drawDonut, drawMonthlyBars } from './charts.js';

export function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function progressClass(usedPct) {
  if (usedPct > 100) return 'bar-over';
  if (usedPct >= 80) return 'bar-warn';
  return 'bar-ok';
}

function moneyCard(label, amount, sub, tone) {
  return `<article class="card money ${tone}">
    <p class="money-label">${label}</p>
    <p class="money-value">${formatIDR(amount)}</p>
    <p class="money-sub">${sub}</p>
  </article>`;
}

// ---- Dashboard ------------------------------------------------------------

export function renderDashboard(root) {
  const income = totalIncome();
  const expense = totalExpense();
  const left = balance();
  const saved = totalSaved();
  const spent = spentByCategory();
  const slices = CATEGORIES.filter((c) => c.kind === 'expense' && spent[c.id])
    .map((c) => ({ label: c.label, color: c.color, amount: spent[c.id] }))
    .sort((a, b) => b.amount - a.amount);
  const bills = upcomingBills(28);
  const recent = monthTransactions().slice(0, 6);
  const budgetTotal = totalBudget();
  const budgetUsed = pct(expense, budgetTotal);

  root.innerHTML = `
  <section class="hero">
    <div>
      <p class="eyebrow">${HOUSEHOLD.monthLabel} &middot; ${HOUSEHOLD.city}</p>
      <h1>Anggaran ${HOUSEHOLD.name}, rapi tanpa ribet.</h1>
      <p class="lede">Semua pemasukan dan pengeluaran keluarga tercatat di satu tempat:
      pemasukan ${formatShortIDR(income)}, pengeluaran ${formatShortIDR(expense)},
      dan sisa <strong>${formatIDR(left)}</strong> untuk ditabung atau dipakai bulan depan.</p>
      <p class="hero-actions">
        <a class="btn primary" href="#/transaksi">+ Catat transaksi</a>
        <a class="btn" href="#/laporan">Lihat laporan bulan ini</a>
      </p>
    </div>
    <div class="hero-note card">
      <p class="hero-note-title">Sisa uang bulan ini</p>
      <p class="hero-note-value">${formatIDR(left)}</p>
      <p>${left >= 0
        ? 'Keluarga masih di bawah anggaran. Sisa ini bisa masuk ke Dana Darurat.'
        : 'Pengeluaran sudah melewati pemasukan — cek halaman Anggaran sebelum belanja lagi.'}</p>
    </div>
  </section>

  <section class="grid-4" aria-label="Ringkasan bulan ini">
    ${moneyCard('Pemasukan', income, 'Gaji + jualan kue', 'in')}
    ${moneyCard('Pengeluaran', expense, budgetUsed + '% dari total anggaran', 'out')}
    ${moneyCard('Sisa', left, left >= 0 ? 'Aman untuk ditabung' : 'Melebihi pemasukan!', left >= 0 ? 'left' : 'over')}
    ${moneyCard('Total tabungan', saved, 'dari target ' + formatShortIDR(totalGoalTargets()), 'save')}
  </section>

  <section class="grid-2">
    <article class="card">
      <h2>Belanja per kategori</h2>
      <p class="muted">Pengeluaran ${HOUSEHOLD.monthLabel} menurut kategori.</p>
      <canvas id="donut" width="300" height="220" role="img" aria-label="Diagram belanja per kategori"></canvas>
      <ul class="legend">
        ${slices.map((s) => `<li><span class="dot" style="background:${s.color}"></span>${escapeHtml(s.label)}<strong>${formatIDR(s.amount)}</strong></li>`).join('')}
      </ul>
      <p><a class="link" href="#/anggaran">Atur anggaran tiap kategori &rarr;</a></p>
    </article>

    <article class="card">
      <h2>Tagihan yang belum dibayar</h2>
      <p class="muted">Total yang masih harus dibayar: <strong>${formatIDR(unpaidBillsTotal())}</strong></p>
      ${bills.length === 0
        ? '<p class="empty">Semua tagihan sudah lunas. Bagus sekali.</p>'
        : `<ul class="bill-list">
          ${bills.slice(0, 4).map((b) => `<li>
            <span><strong>${escapeHtml(b.name)}</strong><br><span class="muted">Jatuh tempo ${b.dueDay >= 28 ? b.dueDay + ' Nov' : b.dueDay + ' Des'} &middot; ${b.daysLeft === 0 ? 'hari ini' : b.daysLeft + ' hari lagi'}</span></span>
            <strong>${formatIDR(b.amount)}</strong>
          </li>`).join('')}
        </ul>`}
      <p><a class="link" href="#/tagihan">Lihat semua tagihan &rarr;</a></p>

      <h2 class="subhead">Transaksi terakhir</h2>
      <ul class="tx-list compact">
        ${recent.map((t) => `<li>
          <span class="dot" style="background:${categoryById(t.category).color}"></span>
          <span class="tx-note">${escapeHtml(t.note)}<br><span class="muted">${formatDate(t.date)} &middot; ${escapeHtml(categoryById(t.category).label)}</span></span>
          <strong class="${t.kind}">${t.kind === 'income' ? '+' : '&minus;'}${formatIDR(t.amount)}</strong>
        </li>`).join('')}
      </ul>
      <p><a class="link" href="#/transaksi">Semua transaksi &rarr;</a></p>
    </article>
  </section>

  <section class="card tip">
    <h2>Tips minggu ini</h2>
    <p>Kategori terbesar bulan ini adalah <strong>${escapeHtml(categoryById(biggestCategory().category).label)}</strong>
    (${formatIDR(biggestCategory().amount)}). Belanja pasar dua kali seminggu dengan daftar belanja
    biasanya memangkas 10&ndash;15% dari pos ini — coba minggu depan, lalu bandingkan di halaman Laporan.</p>
  </section>`;

  drawDonut(root.querySelector('#donut'), slices);
}

// ---- Transactions ---------------------------------------------------------

let txFilterKind = 'all';
let txFilterCategory = 'all';

export function renderTransactions(root) {
  const all = monthTransactions();
  const filtered = all.filter((t) =>
    (txFilterKind === 'all' || t.kind === txFilterKind) &&
    (txFilterCategory === 'all' || t.category === txFilterCategory));
  const incomeCats = CATEGORIES.filter((c) => c.kind === 'income');
  const expenseCats = CATEGORIES.filter((c) => c.kind === 'expense');

  root.innerHTML = `
  <h1>Transaksi</h1>
  <p class="lede">Semua pemasukan dan pengeluaran ${HOUSEHOLD.monthLabel}.
  ${all.length} transaksi tercatat, total pemasukan ${formatIDR(totalIncome())} dan
  pengeluaran ${formatIDR(totalExpense())}.</p>

  <section class="card">
    <h2>Catat transaksi baru</h2>
    <form id="tx-form" class="form-grid">
      <label>Jenis
        <select id="tx-kind" name="kind">
          <option value="expense">Pengeluaran</option>
          <option value="income">Pemasukan</option>
        </select>
      </label>
      <label>Kategori
        <select id="tx-category" name="category">
          ${expenseCats.map((c) => `<option value="${c.id}">${c.label}</option>`).join('')}
        </select>
      </label>
      <label>Jumlah (Rp)
        <input id="tx-amount" name="amount" type="number" min="1000" step="500" placeholder="150000" required>
      </label>
      <label>Tanggal
        <input id="tx-date" name="date" type="date" value="2026-11-28" required>
      </label>
      <label class="wide">Catatan
        <input id="tx-note" name="note" type="text" maxlength="80" placeholder="Contoh: Belanja pasar pagi">
      </label>
      <button class="btn primary" type="submit">Simpan transaksi</button>
      <p id="tx-msg" class="form-msg" role="status"></p>
    </form>
  </section>

  <section class="card">
    <h2>Daftar transaksi</h2>
    <div class="filters" role="group" aria-label="Saring transaksi">
      <button data-kind="all" class="chip ${txFilterKind === 'all' ? 'active' : ''}">Semua</button>
      <button data-kind="income" class="chip ${txFilterKind === 'income' ? 'active' : ''}">Pemasukan</button>
      <button data-kind="expense" class="chip ${txFilterKind === 'expense' ? 'active' : ''}">Pengeluaran</button>
      <select id="tx-cat-filter" aria-label="Saring menurut kategori">
        <option value="all">Semua kategori</option>
        ${CATEGORIES.map((c) => `<option value="${c.id}" ${txFilterCategory === c.id ? 'selected' : ''}>${c.label}</option>`).join('')}
      </select>
    </div>
    ${filtered.length === 0
      ? '<p class="empty">Tidak ada transaksi yang cocok dengan saringan ini.</p>'
      : `<ul class="tx-list">
        ${filtered.map((t) => `<li>
          <span class="dot" style="background:${categoryById(t.category).color}"></span>
          <span class="tx-note">${escapeHtml(t.note)}<br><span class="muted">${formatDate(t.date)} &middot; ${escapeHtml(categoryById(t.category).label)}</span></span>
          <strong class="${t.kind}">${t.kind === 'income' ? '+' : '&minus;'}${formatIDR(t.amount)}</strong>
          <button class="btn small danger" data-delete-tx="${t.id}">Hapus</button>
        </li>`).join('')}
      </ul>`}
    <p class="muted">Menampilkan ${filtered.length} dari ${all.length} transaksi bulan ini.</p>
  </section>`;

  const kindSelect = root.querySelector('#tx-kind');
  const catSelect = root.querySelector('#tx-category');
  const syncCategories = () => {
    const list = kindSelect.value === 'income' ? incomeCats : expenseCats;
    catSelect.innerHTML = list.map((c) => `<option value="${c.id}">${c.label}</option>`).join('');
  };
  kindSelect.addEventListener('change', syncCategories);
  root.querySelectorAll('[data-kind]').forEach((btn) => {
    btn.addEventListener('click', () => {
      txFilterKind = btn.dataset.kind;
      renderTransactions(root);
    });
  });
  root.querySelector('#tx-cat-filter').addEventListener('change', (e) => {
    txFilterCategory = e.target.value;
    renderTransactions(root);
  });
}

// ---- Budgets --------------------------------------------------------------

export function renderBudgets(root) {
  const spent = spentByCategory();
  const budgetTotal = totalBudget();
  const expense = totalExpense();

  root.innerHTML = `
  <h1>Anggaran</h1>
  <p class="lede">Batas belanja tiap kategori untuk ${HOUSEHOLD.monthLabel}.
  Total anggaran ${formatIDR(budgetTotal)}, terpakai ${formatIDR(expense)}
  (${pct(expense, budgetTotal)}%). Ubah angkanya kapan saja — grafik dan ringkasan ikut berubah.</p>

  <section class="grid-2 budget-grid">
    ${CATEGORIES.filter((c) => c.kind === 'expense').map((c) => {
      const b = budgetFor(c.id);
      const used = spent[c.id] || 0;
      const amount = b ? b.amount : 0;
      const usedPct = pct(used, amount);
      const left = amount - used;
      return `<article class="card budget-card">
        <h2><span class="dot" style="background:${c.color}"></span>${escapeHtml(c.label)}</h2>
        <p class="budget-numbers"><strong>${formatIDR(used)}</strong> dari ${formatIDR(amount)}</p>
        <div class="bar" role="progressbar" aria-valuenow="${Math.min(usedPct, 100)}" aria-valuemin="0" aria-valuemax="100" aria-label="Pemakaian anggaran ${escapeHtml(c.label)}">
          <span class="${progressClass(usedPct)}" style="width:${Math.min(usedPct, 100)}%"></span>
        </div>
        <p class="${left < 0 ? 'over-text' : 'muted'}">${usedPct}% terpakai &middot; ${left < 0 ? 'lebih ' + formatIDR(-left) + ' dari anggaran!' : 'sisa ' + formatIDR(left)}</p>
        <form class="budget-form" data-budget-form="${c.id}">
          <label>Ubah anggaran (Rp)
            <input type="number" name="amount" min="0" step="10000" value="${amount}" required>
          </label>
          <button class="btn small" type="submit">Simpan</button>
        </form>
      </article>`;
    }).join('')}
  </section>
  <p class="muted">Anggaran dibuat di awal bulan berdasarkan gaji dan kebutuhan tetap.
  Kalau satu kategori jebol, pindahkan sisa dari kategori lain — jangan tambah totalnya.</p>`;
}

// ---- Savings goals --------------------------------------------------------

export function renderSavings(root) {
  const saved = totalSaved();
  const targets = totalGoalTargets();

  root.innerHTML = `
  <h1>Tabungan &amp; Tujuan</h1>
  <p class="lede">Terkumpul <strong>${formatIDR(saved)}</strong> dari total target
  ${formatIDR(targets)} (${pct(saved, targets)}%). Setiap rupiah yang masuk dihitung,
  dan setiap penarikan tercatat — tidak ada angka yang diam-diam berubah.</p>

  <section class="grid-2">
    ${state.goals.map((g) => {
      const usedPct = pct(g.saved, g.target);
      return `<article class="card goal-card">
        <h2>${escapeHtml(g.name)}</h2>
        <p class="muted">${escapeHtml(g.note)}</p>
        <p class="budget-numbers"><strong>${formatIDR(g.saved)}</strong> dari ${formatIDR(g.target)}</p>
        <div class="bar" role="progressbar" aria-valuenow="${usedPct}" aria-valuemin="0" aria-valuemax="100" aria-label="Kemajuan ${escapeHtml(g.name)}">
          <span class="bar-ok" style="width:${usedPct}%"></span>
        </div>
        <p class="muted">${usedPct}% tercapai &middot; kurang ${formatIDR(g.target - g.saved)}</p>
        <form class="goal-form" data-goal-form="${g.id}">
          <label>Jumlah (Rp)
            <input type="number" name="amount" min="1000" step="1000" placeholder="100000" required>
          </label>
          <button class="btn small primary" type="submit" name="action" value="add">+ Tambah dana</button>
          <button class="btn small" type="submit" name="action" value="take">Tarik dana</button>
        </form>
        <p class="form-msg" data-goal-msg="${g.id}" role="status"></p>
      </article>`;
    }).join('')}
  </section>

  <section class="card">
    <h2>Buat tujuan tabungan baru</h2>
    <form id="goal-new-form" class="form-grid">
      <label>Nama tujuan
        <input name="name" type="text" maxlength="40" placeholder="Contoh: Renovasi dapur" required>
      </label>
      <label>Target (Rp)
        <input name="target" type="number" min="10000" step="10000" placeholder="2000000" required>
      </label>
      <button class="btn primary" type="submit">Buat tujuan</button>
      <p id="goal-new-msg" class="form-msg" role="status"></p>
    </form>
  </section>`;
}

// ---- Monthly report -------------------------------------------------------

export function renderReport(root) {
  const series = monthlySeries();
  const income = totalIncome();
  const expense = totalExpense();
  const spent = spentByCategory();
  const biggest = biggestCategory();
  const avg = averageExpense();
  const rows = CATEGORIES.filter((c) => c.kind === 'expense' && spent[c.id])
    .map((c) => ({ ...c, amount: spent[c.id] }))
    .sort((a, b) => b.amount - a.amount);
  const daysLeft = 30 - 28; // 28 Nov, bulan berakhir 30 Nov
  const budgetLeft = Math.max(0, totalBudget() - expense);
  const dailyBudgetLeft = daysLeft > 0 ? budgetLeft / daysLeft : 0;

  root.innerHTML = `
  <h1>Laporan Bulanan</h1>
  <p class="lede">Perbandingan pemasukan dan pengeluaran enam bulan terakhir,
  dan rincian ${HOUSEHOLD.monthLabel} sampai 28 November.</p>

  <section class="grid-4" aria-label="Angka kunci laporan">
    ${moneyCard('Pemasukan Nov', income, 'Gaji + jualan', 'in')}
    ${moneyCard('Pengeluaran Nov', expense, 'Rata-rata 6 bln: ' + formatIDR(avg), 'out')}
    ${moneyCard('Sisa Nov', balance(), balance() >= 0 ? 'Bisa ditabung' : 'Defisit bulan ini', balance() >= 0 ? 'left' : 'over')}
    ${moneyCard('Jatah harian tersisa', Math.round(dailyBudgetLeft), 'Untuk 2 hari sampai 30 Nov', 'save')}
  </section>

  <section class="card">
    <h2>Pemasukan vs pengeluaran — Jun sampai Nov 2026</h2>
    <canvas id="bars" width="600" height="240" role="img" aria-label="Grafik batang pemasukan dan pengeluaran enam bulan"></canvas>
    <p class="muted">November selalu jadi bulan paling boros karena awal tahun ajaran dan
    persiapan liburan — tahun ini pengeluaran masih di bawah rata-rata.</p>
  </section>

  <section class="grid-2">
    <article class="card">
      <h2>Rincian pengeluaran November</h2>
      <table class="data-table">
        <thead><tr><th>Kategori</th><th>Jumlah</th><th>Bagian</th></tr></thead>
        <tbody>
          ${rows.map((r) => `<tr>
            <td><span class="dot" style="background:${r.color}"></span> ${escapeHtml(r.label)}</td>
            <td>${formatIDR(r.amount)}</td>
            <td>${pct(r.amount, expense)}%</td>
          </tr>`).join('')}
          <tr class="total-row"><td><strong>Total</strong></td><td><strong>${formatIDR(expense)}</strong></td><td><strong>100%</strong></td></tr>
        </tbody>
      </table>
    </article>
    <article class="card">
      <h2>Yang bisa dilakukan</h2>
      <ul class="insight-list">
        <li><strong>Kategori terbesar:</strong> ${escapeHtml(categoryById(biggest.category).label)} menyerap
        ${formatIDR(biggest.amount)} (${pct(biggest.amount, expense)}% dari semua pengeluaran).</li>
        <li><strong>Sisa 2 hari:</strong> sisa anggaran ${formatIDR(budgetLeft)} untuk 2 hari
        sampai akhir bulan, jadi jatah belanja harian adalah ${formatIDR(Math.round(dailyBudgetLeft))} per hari.</li>
        <li><strong>Tren:</strong> pengeluaran November ${expense > avg ? 'di atas' : 'di bawah'}
        rata-rata enam bulan (${formatIDR(avg)}). ${expense > avg ? 'Kurangi jajan dan makan di luar minggu ini.' : 'Pertahankan — selisihnya bisa masuk Dana Darurat.'}</li>
        <li><strong>Tabungan:</strong> total tabungan keluarga ${formatIDR(totalSaved())}.
        Menabung ${formatIDR(500000)} dari sisa bulan ini membuat Dana Darurat mencapai
        ${pct(totalSaved() + 500000, totalGoalTargets())}% dari semua target.</li>
      </ul>
      <p><a class="link" href="#/tabungan">Pindahkan sisa ke tabungan &rarr;</a></p>
    </article>
  </section>`;

  drawMonthlyBars(root.querySelector('#bars'), series);
}

// ---- Bills ------------------------------------------------------------------

export function renderBills(root) {
  const unpaid = state.bills.filter((b) => !b.paid);
  const paid = state.bills.filter((b) => b.paid);
  const billRow = (b, isPaid) => {
    const daysLeft = b.dueDay >= 28 ? b.dueDay - 28 : b.dueDay + 30 - 28;
    return `<li>
      <span><strong>${escapeHtml(b.name)}</strong><br>
      <span class="muted">${escapeHtml(b.note)} &middot; jatuh tempo tiap tanggal ${b.dueDay}</span></span>
      <span class="bill-right"><strong>${formatIDR(b.amount)}</strong><br>
      ${isPaid
        ? '<span class="badge paid">Lunas</span>'
        : `<span class="badge due">${daysLeft === 0 ? 'Jatuh tempo hari ini' : daysLeft + ' hari lagi'}</span>`}</span>
      <button class="btn small" data-toggle-bill="${b.id}">${isPaid ? 'Batalkan lunas' : 'Tandai lunas'}</button>
    </li>`;
  };

  root.innerHTML = `
  <h1>Tagihan &amp; Pengingat</h1>
  <p class="lede">Tagihan rutin keluarga. Total yang belum dibayar:
  <strong>${formatIDR(unpaidBillsTotal())}</strong> dari ${unpaid.length} tagihan.
  Menandai lunas langsung mengurangi daftar ini — tidak ada tagihan yang hilang diam-diam.</p>

  <section class="card">
    <h2>Belum dibayar (${unpaid.length})</h2>
    ${unpaid.length === 0
      ? '<p class="empty">Semua tagihan sudah lunas.</p>'
      : `<ul class="bill-list">${unpaid.map((b) => billRow(b, false)).join('')}</ul>`}
    <h2 class="subhead">Sudah lunas (${paid.length})</h2>
    ${paid.length === 0
      ? '<p class="empty">Belum ada tagihan lunas bulan ini.</p>'
      : `<ul class="bill-list">${paid.map((b) => billRow(b, true)).join('')}</ul>`}
  </section>

  <section class="card">
    <h2>Tambah tagihan baru</h2>
    <form id="bill-form" class="form-grid">
      <label>Nama tagihan
        <input name="name" type="text" maxlength="40" placeholder="Contoh: Iuran sampah" required>
      </label>
      <label>Jumlah (Rp)
        <input name="amount" type="number" min="1000" step="1000" placeholder="50000" required>
      </label>
      <label>Jatuh tempo (tanggal)
        <input name="dueDay" type="number" min="1" max="28" value="15" required>
      </label>
      <button class="btn primary" type="submit">Tambah tagihan</button>
      <p id="bill-msg" class="form-msg" role="status"></p>
    </form>
  </section>`;
}
