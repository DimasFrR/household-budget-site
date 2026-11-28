// DompetKeluarga — seed data for the Mahesa household, November 2026.
// Every figure is a realistic example for a family of four in Tasikmalaya:
// two working parents, two school-age children, one motorcycle.
// The store (store.js) loads this once, then keeps the household's own
// edits in localStorage, so every control on the site works on real data.

export const HOUSEHOLD = {
  name: 'Keluarga Mahesa',
  city: 'Tasikmalaya, Jawa Barat',
  members: 4,
  monthLabel: 'November 2026',
  monthKey: '2026-11',
  currency: 'IDR',
};

export const CATEGORIES = [
  { id: 'dapur', label: 'Makanan & Dapur', color: '#16a34a', kind: 'expense' },
  { id: 'listrik', label: 'Listrik & Air', color: '#0284c7', kind: 'expense' },
  { id: 'transport', label: 'Transportasi', color: '#d97706', kind: 'expense' },
  { id: 'pendidikan', label: 'Pendidikan Anak', color: '#7c3aed', kind: 'expense' },
  { id: 'kesehatan', label: 'Kesehatan', color: '#dc2626', kind: 'expense' },
  { id: 'hiburan', label: 'Hiburan', color: '#db2777', kind: 'expense' },
  { id: 'rumah', label: 'Rumah Tangga', color: '#57534e', kind: 'expense' },
  { id: 'lainnya', label: 'Lainnya', color: '#64748b', kind: 'expense' },
  { id: 'gaji', label: 'Gaji', color: '#15803d', kind: 'income' },
  { id: 'usaha', label: 'Usaha & Jualan', color: '#0f766e', kind: 'income' },
  { id: 'pemasukan-lain', label: 'Pemasukan Lain', color: '#4d7c0f', kind: 'income' },
];

export const categoryById = (id) => CATEGORIES.find((c) => c.id === id) || CATEGORIES[7];

// Monthly budgets for November 2026 (rupiah).
export const SEED_BUDGETS = [
  { category: 'dapur', amount: 2500000 },
  { category: 'listrik', amount: 800000 },
  { category: 'transport', amount: 600000 },
  { category: 'pendidikan', amount: 1000000 },
  { category: 'kesehatan', amount: 400000 },
  { category: 'hiburan', amount: 500000 },
  { category: 'rumah', amount: 400000 },
  { category: 'lainnya', amount: 350000 },
];

// Savings goals (rupiah).
export const SEED_GOALS = [
  { id: 'g-darurat', name: 'Dana Darurat', target: 12000000, saved: 7250000, note: 'Enam bulan biaya hidup, jaga-jaga kalau ada yang sakit atau motor rusak.' },
  { id: 'g-liburan', name: 'Liburan Keluarga', target: 5000000, saved: 2100000, note: 'Rencana ke Pangandaran saat libur sekolah, Juni 2027.' },
  { id: 'g-motor', name: 'DP Motor Baru', target: 8000000, saved: 3400000, note: 'Motor lama sudah sering mogok; DP ditargetkan lunas Maret 2027.' },
  { id: 'g-kurban', name: 'Kurban 2027', target: 3500000, saved: 900000, note: 'Disimpan sedikit demi sedikit sejak September.' },
];

// Recurring bills. `dueDay` is the day of the month it falls due.
export const SEED_BILLS = [
  { id: 'b-spp', name: 'SPP Sekolah Anak', amount: 650000, dueDay: 10, paid: false, note: 'Dua anak, SDN dan SMP.' },
  { id: 'b-bpjs', name: 'BPJS Kesehatan', amount: 105000, dueDay: 10, paid: false, note: 'Kelas 3, 3 jiwa terdaftar.' },
  { id: 'b-motor', name: 'Cicilan Motor', amount: 850000, dueDay: 5, paid: false, note: 'Angsuran ke-14 dari 35.' },
  { id: 'b-internet', name: 'Internet Rumah', amount: 275000, dueDay: 15, paid: true, note: 'Paket 30 Mbps.' },
  { id: 'b-listrik', name: 'Listrik PLN', amount: 312000, dueDay: 20, paid: true, note: 'Token 900 VA, pemakaian November.' },
  { id: 'b-air', name: 'Air PDAM', amount: 145000, dueDay: 25, paid: true, note: 'Pemakaian 18 m³ bulan ini.' },
  { id: 'b-arisan', name: 'Arisan RT', amount: 200000, dueDay: 30, paid: false, note: 'Giliran Bu Mahesa bulan Februari.' },
];

// Income and spending actually recorded in November 2026 so far.
// id, date (YYYY-MM-DD), kind, category, amount, note.
export const SEED_TRANSACTIONS = [
  { id: 't01', date: '2026-11-03', kind: 'income', category: 'gaji', amount: 3200000, note: 'Gaji Ibu — toko kelontong' },
  { id: 't02', date: '2026-11-05', kind: 'income', category: 'gaji', amount: 5800000, note: 'Gaji Ayah — guru honorer' },
  { id: 't03', date: '2026-11-01', kind: 'expense', category: 'dapur', amount: 485000, note: 'Beras 25 kg + minyak + gula' },
  { id: 't04', date: '2026-11-02', kind: 'expense', category: 'dapur', amount: 185000, note: 'Belanja pasar pagi: sayur, ayam, telur' },
  { id: 't05', date: '2026-11-04', kind: 'expense', category: 'transport', amount: 150000, note: 'BBM motor full tank' },
  { id: 't06', date: '2026-11-06', kind: 'expense', category: 'pendidikan', amount: 650000, note: 'SPP dua anak bulan November' },
  { id: 't07', date: '2026-11-07', kind: 'expense', category: 'dapur', amount: 240000, note: 'Belanja mingguan: daging, ikan, buah' },
  { id: 't08', date: '2026-11-08', kind: 'expense', category: 'hiburan', amount: 125000, note: 'Makan bakso bareng keluarga' },
  { id: 't09', date: '2026-11-09', kind: 'expense', category: 'dapur', amount: 165000, note: 'Belanja pasar: tempe, tahu, sayur' },
  { id: 't10', date: '2026-11-10', kind: 'income', category: 'usaha', amount: 450000, note: 'Jualan kue pesanan tetangga' },
  { id: 't11', date: '2026-11-11', kind: 'expense', category: 'kesehatan', amount: 185000, note: 'Obat batuk anak + vitamin' },
  { id: 't12', date: '2026-11-12', kind: 'expense', category: 'dapur', amount: 210000, note: 'Belanja mingguan + gas LPG 3 kg' },
  { id: 't13', date: '2026-11-13', kind: 'expense', category: 'rumah', amount: 220000, note: 'Perbaiki genteng bocor' },
  { id: 't14', date: '2026-11-14', kind: 'expense', category: 'transport', amount: 120000, note: 'BBM motor + parkir' },
  { id: 't15', date: '2026-11-15', kind: 'expense', category: 'listrik', amount: 275000, note: 'Internet rumah bulan November' },
  { id: 't16', date: '2026-11-16', kind: 'expense', category: 'dapur', amount: 320000, note: 'Belanja bulanan: sabun, sampo, deterjen' },
  { id: 't17', date: '2026-11-17', kind: 'expense', category: 'pendidikan', amount: 300000, note: 'Les matematika si sulung' },
  { id: 't18', date: '2026-11-18', kind: 'income', category: 'usaha', amount: 620000, note: 'Jualan kue minggu kedua' },
  { id: 't19', date: '2026-11-19', kind: 'expense', category: 'dapur', amount: 175000, note: 'Belanja pasar pagi' },
  { id: 't20', date: '2026-11-20', kind: 'expense', category: 'listrik', amount: 312000, note: 'Token listrik PLN' },
  { id: 't21', date: '2026-11-21', kind: 'expense', category: 'hiburan', amount: 150000, note: 'Nonton + jajan anak di mal' },
  { id: 't22', date: '2026-11-22', kind: 'expense', category: 'dapur', amount: 195000, note: 'Belanja mingguan' },
  { id: 't23', date: '2026-11-23', kind: 'expense', category: 'rumah', amount: 95000, note: 'Sapu, pel, dan lap baru' },
  { id: 't24', date: '2026-11-24', kind: 'expense', category: 'lainnya', amount: 200000, note: 'Arisan RT bulan November' },
  { id: 't25', date: '2026-11-25', kind: 'expense', category: 'listrik', amount: 145000, note: 'Tagihan air PDAM' },
  { id: 't26', date: '2026-11-26', kind: 'expense', category: 'transport', amount: 95000, note: 'Ojek online antar anak les' },
  { id: 't27', date: '2026-11-27', kind: 'expense', category: 'dapur', amount: 205000, note: 'Belanja pasar akhir pekan' },
  { id: 't28', date: '2026-11-27', kind: 'expense', category: 'lainnya', amount: 100000, note: 'Sedekah Jumat' },
  { id: 't29', date: '2026-11-25', kind: 'income', category: 'usaha', amount: 380000, note: 'Jualan kue minggu ketiga' },
  { id: 't30', date: '2026-11-28', kind: 'expense', category: 'dapur', amount: 145000, note: 'Sayur dan lauk hari ini' },
];

// Month-by-month totals for the report page (June–November 2026).
export const SEED_MONTHLY = [
  { month: '2026-06', label: 'Jun 2026', income: 9850000, expense: 8120000 },
  { month: '2026-07', label: 'Jul 2026', income: 10100000, expense: 9450000 },
  { month: '2026-08', label: 'Agu 2026', income: 10250000, expense: 7980000 },
  { month: '2026-09', label: 'Sep 2026', income: 9900000, expense: 8340000 },
  { month: '2026-10', label: 'Okt 2026', income: 10300000, expense: 8760000 },
  { month: '2026-11', label: 'Nov 2026', income: 10450000, expense: 0 }, // expense filled in from the transactions above
];
