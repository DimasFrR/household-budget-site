// DompetKeluarga — boot and routing. Hash routes, one per page, each
// reached from the header navigation; every form on every page is wired
// here, so a submit always changes the store and re-renders the page.
import {
  addTransaction,
  deleteTransaction,
  setBudget,
  addToGoal,
  withdrawFromGoal,
  addGoal,
  toggleBillPaid,
  addBill,
  resetToSeed,
  formatIDR,
} from './store.js';
import {
  renderDashboard,
  renderTransactions,
  renderBudgets,
  renderSavings,
  renderReport,
  renderBills,
} from './views.js';

const ROUTES = {
  '/': { nav: 'dashboard', render: renderDashboard, title: 'Beranda' },
  '/transaksi': { nav: 'transaksi', render: renderTransactions, title: 'Transaksi' },
  '/anggaran': { nav: 'anggaran', render: renderBudgets, title: 'Anggaran' },
  '/tabungan': { nav: 'tabungan', render: renderSavings, title: 'Tabungan' },
  '/laporan': { nav: 'laporan', render: renderReport, title: 'Laporan' },
  '/tagihan': { nav: 'tagihan', render: renderBills, title: 'Tagihan' },
};

const page = document.getElementById('page');

export function currentRoute() {
  const hash = window.location.hash.replace(/^#/, '') || '/';
  return ROUTES[hash] ? hash : '/';
}

function setActiveNav(nav) {
  for (const link of document.querySelectorAll('[data-nav]')) {
    link.classList.toggle('active', link.dataset.nav === nav);
  }
}

function render() {
  const route = ROUTES[currentRoute()];
  setActiveNav(route.nav);
  route.render(page);
  wirePage(page);
  window.scrollTo(0, 0);
}

// Every control on the rendered page gets its handler here. Because views
// re-render after each change, wiring runs again on the fresh DOM.
function wirePage(root) {
  // Transactions: add + delete.
  const txForm = root.querySelector('#tx-form');
  if (txForm) {
    txForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(txForm);
      const tx = addTransaction({
        kind: data.get('kind'),
        category: data.get('category'),
        amount: data.get('amount'),
        date: data.get('date'),
        note: data.get('note'),
      });
      const msg = root.querySelector('#tx-msg');
      if (tx) {
        msg.textContent = `Tersimpan: ${formatIDR(tx.amount)} — ${tx.note}.`;
        txForm.reset();
        txForm.querySelector('#tx-date').value = '2026-11-28';
        render();
        root.querySelector('#tx-msg').textContent = `Tersimpan: ${formatIDR(tx.amount)} — ${tx.note}.`;
      } else {
        msg.textContent = 'Isi jumlah dan tanggal dulu, ya.';
      }
    });
  }
  root.querySelectorAll('[data-delete-tx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (deleteTransaction(btn.dataset.deleteTx)) render();
    });
  });

  // Budgets: one small form per category card.
  root.querySelectorAll('[data-budget-form]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      setBudget(form.dataset.budgetForm, data.get('amount'));
      render();
    });
  });

  // Savings: add / withdraw per goal, plus the new-goal form.
  root.querySelectorAll('[data-goal-form]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const action = e.submitter && e.submitter.value === 'take' ? 'take' : 'add';
      const data = new FormData(form);
      const amount = Number(data.get('amount') || 0);
      const ok = action === 'take'
        ? withdrawFromGoal(form.dataset.goalForm, amount)
        : addToGoal(form.dataset.goalForm, amount);
      const msg = root.querySelector(`[data-goal-msg="${form.dataset.goalForm}"]`);
      if (ok && msg) {
        msg.textContent = action === 'take'
          ? `Ditarik ${formatIDR(amount)} dari tujuan ini.`
          : `Ditambah ${formatIDR(amount)} ke tujuan ini.`;
      }
      render();
    });
  });
  const goalNewForm = root.querySelector('#goal-new-form');
  if (goalNewForm) {
    goalNewForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(goalNewForm);
      const goal = addGoal(data.get('name'), data.get('target'));
      const msg = root.querySelector('#goal-new-msg');
      if (goal) {
        msg.textContent = `Tujuan "${goal.name}" dibuat.`;
        render();
      } else {
        msg.textContent = 'Isi nama dan target dulu, ya.';
      }
    });
  }

  // Bills: toggle paid, plus the add-bill form.
  root.querySelectorAll('[data-toggle-bill]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (toggleBillPaid(btn.dataset.toggleBill)) render();
    });
  });
  const billForm = root.querySelector('#bill-form');
  if (billForm) {
    billForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(billForm);
      const bill = addBill(data.get('name'), data.get('amount'), data.get('dueDay'));
      const msg = root.querySelector('#bill-msg');
      if (bill) {
        msg.textContent = `Tagihan "${bill.name}" ditambahkan.`;
        render();
      } else {
        msg.textContent = 'Isi nama dan jumlah dulu, ya.';
      }
    });
  }
}

document.getElementById('reset-data').addEventListener('click', () => {
  resetToSeed();
  render();
});

window.addEventListener('hashchange', render);
render();
