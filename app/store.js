// DompetKeluarga — the household's store: state, persistence and all the
// money maths. One job only: keep the data true and answer questions about
// it. Rendering lives in views.js, drawing in charts.js.
import {
  HOUSEHOLD,
  SEED_BUDGETS,
  SEED_GOALS,
  SEED_BILLS,
  SEED_TRANSACTIONS,
  SEED_MONTHLY,
  categoryById,
} from './data.js';

const STORAGE_KEY = 'dompetkeluarga-v1';
const MONTH = HOUSEHOLD.monthKey; // '2026-11'

function seedState() {
  return {
    transactions: SEED_TRANSACTIONS.map((t) => ({ ...t })),
    budgets: SEED_BUDGETS.map((b) => ({ ...b })),
    goals: SEED_GOALS.map((g) => ({ ...g })),
    bills: SEED_BILLS.map((b) => ({ ...b })),
    monthly: SEED_MONTHLY.map((m) => ({ ...m })),
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions) || !Array.isArray(parsed.budgets)) return seedState();
    return parsed;
  } catch {
    return seedState();
  }
}

export const state = loadState();

export function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or unavailable: the page still works for this visit.
  }
}

export function resetToSeed() {
  const fresh = seedState();
  state.transactions = fresh.transactions;
  state.budgets = fresh.budgets;
  state.goals = fresh.goals;
  state.bills = fresh.bills;
  state.monthly = fresh.monthly;
  saveState();
}

// ---- formatting ----------------------------------------------------------

export function formatIDR(n) {
  return 'Rp ' + Math.round(n).toLocaleString('id-ID');
}

export function formatShortIDR(n) {
  if (Math.abs(n) >= 1000000) return 'Rp ' + (n / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' jt';
  if (Math.abs(n) >= 1000) return 'Rp ' + Math.round(n / 1000) + ' rb';
  return formatIDR(n);
}

const MONTH_NAMES = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

export function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTH_NAMES[m - 1]} ${y}`;
}

export function pct(numerator, denominator) {
  if (!denominator) return 0;
  return Math.round((numerator / denominator) * 100);
}

// ---- transactions -------------------------------------------------------

export function monthTransactions(month = MONTH) {
  return state.transactions
    .filter((t) => t.date.startsWith(month))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function sumByKind(kind, month = MONTH) {
  return monthTransactions(month)
    .filter((t) => t.kind === kind)
    .reduce((sum, t) => sum + t.amount, 0);
}

export function totalIncome(month = MONTH) {
  return sumByKind('income', month);
}

export function totalExpense(month = MONTH) {
  return sumByKind('expense', month);
}

export function balance(month = MONTH) {
  return totalIncome(month) - totalExpense(month);
}

export function spentByCategory(month = MONTH) {
  const spent = {};
  for (const t of monthTransactions(month)) {
    if (t.kind !== 'expense') continue;
    spent[t.category] = (spent[t.category] || 0) + t.amount;
  }
  return spent;
}

export function addTransaction({ kind, category, amount, date, note }) {
  const cleanAmount = Math.max(0, Math.round(Number(amount) || 0));
  if (!cleanAmount || !date) return null;
  const tx = {
    id: 't' + Date.now().toString(36),
    date,
    kind: kind === 'income' ? 'income' : 'expense',
    category: categoryById(category).id,
    amount: cleanAmount,
    note: (note || '').trim() || categoryById(category).label,
  };
  state.transactions.push(tx);
  saveState();
  return tx;
}

export function deleteTransaction(id) {
  const at = state.transactions.findIndex((t) => t.id === id);
  if (at < 0) return false;
  state.transactions.splice(at, 1);
  saveState();
  return true;
}

// ---- budgets -------------------------------------------------------------

export function budgetFor(category) {
  return state.budgets.find((b) => b.category === category);
}

export function setBudget(category, amount) {
  const clean = Math.max(0, Math.round(Number(amount) || 0));
  const found = budgetFor(category);
  if (found) found.amount = clean;
  else state.budgets.push({ category, amount: clean });
  saveState();
}

export function totalBudget() {
  return state.budgets.reduce((sum, b) => sum + b.amount, 0);
}

// ---- savings goals ------------------------------------------------------

export function addToGoal(id, amount) {
  const goal = state.goals.find((g) => g.id === id);
  if (!goal) return false;
  const clean = Math.max(0, Math.round(Number(amount) || 0));
  if (!clean) return false;
  goal.saved = Math.min(goal.target, goal.saved + clean);
  saveState();
  return true;
}

export function withdrawFromGoal(id, amount) {
  const goal = state.goals.find((g) => g.id === id);
  if (!goal) return false;
  const clean = Math.max(0, Math.round(Number(amount) || 0));
  if (!clean) return false;
  goal.saved = Math.max(0, goal.saved - clean);
  saveState();
  return true;
}

export function addGoal(name, target) {
  const cleanTarget = Math.max(0, Math.round(Number(target) || 0));
  const cleanName = (name || '').trim();
  if (!cleanName || !cleanTarget) return null;
  const goal = { id: 'g' + Date.now().toString(36), name: cleanName, target: cleanTarget, saved: 0, note: 'Target baru keluarga.' };
  state.goals.push(goal);
  saveState();
  return goal;
}

export function totalSaved() {
  return state.goals.reduce((sum, g) => sum + g.saved, 0);
}

export function totalGoalTargets() {
  return state.goals.reduce((sum, g) => sum + g.target, 0);
}

// ---- bills ---------------------------------------------------------------

export function toggleBillPaid(id) {
  const bill = state.bills.find((b) => b.id === id);
  if (!bill) return false;
  bill.paid = !bill.paid;
  saveState();
  return true;
}

export function addBill(name, amount, dueDay) {
  const cleanName = (name || '').trim();
  const cleanAmount = Math.max(0, Math.round(Number(amount) || 0));
  const cleanDay = Math.min(28, Math.max(1, Math.round(Number(dueDay) || 1)));
  if (!cleanName || !cleanAmount) return null;
  const bill = { id: 'b' + Date.now().toString(36), name: cleanName, amount: cleanAmount, dueDay: cleanDay, paid: false, note: 'Tagihan baru.' };
  state.bills.push(bill);
  saveState();
  return bill;
}

// Bills still unpaid, soonest due first. `todayDay` is the day of the month.
export function upcomingBills(todayDay = 28) {
  return state.bills
    .filter((b) => !b.paid)
    .map((b) => ({ ...b, daysLeft: b.dueDay >= todayDay ? b.dueDay - todayDay : b.dueDay + 30 - todayDay }))
    .sort((a, b) => a.daysLeft - b.daysLeft);
}

export function unpaidBillsTotal() {
  return state.bills.filter((b) => !b.paid).reduce((sum, b) => sum + b.amount, 0);
}

// ---- monthly report ------------------------------------------------------

export function monthlySeries() {
  const expenseThisMonth = totalExpense(MONTH);
  return state.monthly.map((m) => (m.month === MONTH ? { ...m, expense: expenseThisMonth } : { ...m }));
}

export function averageExpense() {
  const series = monthlySeries();
  return Math.round(series.reduce((sum, m) => sum + m.expense, 0) / series.length);
}

export function biggestCategory(month = MONTH) {
  const spent = spentByCategory(month);
  let best = null;
  for (const [category, amount] of Object.entries(spent)) {
    if (!best || amount > best.amount) best = { category, amount };
  }
  return best;
}
