// DompetKeluarga — charts drawn with plain canvas from the site's own data.
// No library, no network: every pixel comes from the household's numbers.
import { formatShortIDR } from './store.js';

function setupCanvas(canvas, heightCss) {
  const dpr = window.devicePixelRatio || 1;
  const widthCss = canvas.clientWidth || canvas.parentElement.clientWidth || 300;
  canvas.width = Math.round(widthCss * dpr);
  canvas.height = Math.round(heightCss * dpr);
  canvas.style.height = heightCss + 'px';
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, widthCss, heightCss);
  return { ctx, width: widthCss, height: heightCss };
}

// Donut of spending by category. `slices` is [{ label, color, amount }].
export function drawDonut(canvas, slices) {
  const { ctx, width, height } = setupCanvas(canvas, 220);
  const total = slices.reduce((sum, s) => sum + s.amount, 0);
  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(width, height) / 2 - 14;
  const inner = radius * 0.62;
  if (!total) {
    ctx.fillStyle = '#94a3b8';
    ctx.font = '14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Belum ada pengeluaran bulan ini.', cx, cy);
    return;
  }
  let angle = -Math.PI / 2;
  for (const slice of slices) {
    const sweep = (slice.amount / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = slice.color;
    ctx.fill();
    angle += sweep;
  }
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#1c1917';
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(formatShortIDR(total), cx, cy - 2);
  ctx.fillStyle = '#78716c';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('total belanja', cx, cy + 16);
}

// Grouped bars: income (green) vs expense (red) per month.
// `series` is [{ label, income, expense }].
export function drawMonthlyBars(canvas, series) {
  const { ctx, width, height } = setupCanvas(canvas, 240);
  const padLeft = 64;
  const padBottom = 28;
  const padTop = 12;
  const plotW = width - padLeft - 16;
  const plotH = height - padTop - padBottom;
  const max = Math.max(...series.map((m) => Math.max(m.income, m.expense)), 1);
  const niceMax = Math.ceil(max / 5000000) * 5000000;

  // Gridlines and value labels.
  ctx.strokeStyle = '#e7e5e4';
  ctx.fillStyle = '#78716c';
  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'right';
  for (let i = 0; i <= 4; i++) {
    const value = (niceMax * i) / 4;
    const y = padTop + plotH - (plotH * i) / 4;
    ctx.beginPath();
    ctx.moveTo(padLeft, y);
    ctx.lineTo(width - 16, y);
    ctx.stroke();
    ctx.fillText(formatShortIDR(value), padLeft - 8, y + 4);
  }

  const groupW = plotW / series.length;
  const barW = Math.min(26, (groupW - 24) / 2);
  ctx.textAlign = 'center';
  series.forEach((m, i) => {
    const groupX = padLeft + i * groupW + groupW / 2;
    const incomeH = (m.income / niceMax) * plotH;
    const expenseH = (m.expense / niceMax) * plotH;
    ctx.fillStyle = '#15803d';
    ctx.fillRect(groupX - barW - 3, padTop + plotH - incomeH, barW, incomeH);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(groupX + 3, padTop + plotH - expenseH, barW, expenseH);
    ctx.fillStyle = '#44403c';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(m.label, groupX, height - 8);
  });

  // Legend.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#15803d';
  ctx.fillRect(padLeft, 0, 12, 12);
  ctx.fillStyle = '#44403c';
  ctx.fillText('Pemasukan', padLeft + 18, 10);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(padLeft + 110, 0, 12, 12);
  ctx.fillStyle = '#44403c';
  ctx.fillText('Pengeluaran', padLeft + 128, 10);
}
