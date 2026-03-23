/* =============================================
   SMT PRODUCTION DASHBOARD — LOGIC
   Chart.js UPH Chart, Mock Data, Live Clock,
   Feeder Table, Auto-Refresh
   ============================================= */

// ─── CONFIGURATION ─────────────────────────────────
const CONFIG = {
  dailyTarget: 900,
  shiftStart: '08:30',
  shiftEnd: '17:30',
  totalShiftHours: 9,
  refreshIntervalMs: 10000, // auto-refresh every 10 seconds
  lineName: 'SMT Line-1',
  shiftLabel: 'Shift 1 [08:30 – 17:30]',
};

CONFIG.targetUPH = Math.round(CONFIG.dailyTarget / CONFIG.totalShiftHours);

// ─── TIME SLOT LABELS ──────────────────────────────
const TIME_SLOTS = [];
for (let i = 0; i < CONFIG.totalShiftHours; i++) {
  const startH = 8 + Math.floor((30 + i * 60) / 60);
  const startM = (30 + i * 60) % 60;
  const endH = 8 + Math.floor((30 + (i + 1) * 60) / 60);
  const endM = (30 + (i + 1) * 60) % 60;
  const fmt = (h, m) => `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  TIME_SLOTS.push(`${fmt(startH, startM)}–${fmt(endH, endM)}`);
}

// ─── FEEDER / COMPONENT MOCK DATA ──────────────────
const FEEDER_DATA = [
  { feeder: 'F01-8mm', component: 'CAP 100nF 0402 X7R', loaded: 5000 },
  { feeder: 'F02-8mm', component: 'RES 10K 0402 1%', loaded: 5000 },
  { feeder: 'F03-8mm', component: 'CAP 1uF 0402 X5R', loaded: 4000 },
  { feeder: 'F04-12mm', component: 'IC STM32F407 LQFP64', loaded: 800 },
  { feeder: 'F05-8mm', component: 'RES 4.7K 0402 1%', loaded: 5000 },
  { feeder: 'F06-8mm', component: 'CAP 10nF 0402 X7R', loaded: 5000 },
  { feeder: 'F07-16mm', component: 'CONN USB-C 24P SMD', loaded: 600 },
  { feeder: 'F08-8mm', component: 'LED 0402 GREEN 20mA', loaded: 3000 },
  { feeder: 'F09-8mm', component: 'RES 100R 0402 5%', loaded: 5000 },
  { feeder: 'F10-12mm', component: 'IC LM358 SOP-8', loaded: 1200 },
  { feeder: 'F11-8mm', component: 'CAP 22pF 0402 NP0', loaded: 4000 },
  { feeder: 'F12-8mm', component: 'RES 1K 0402 1%', loaded: 5000 },
  { feeder: 'F13-12mm', component: 'DIODE BAT54S SOT-23', loaded: 2000 },
  { feeder: 'F14-8mm', component: 'CAP 4.7uF 0603 X5R', loaded: 3500 },
  { feeder: 'F15-8mm', component: 'RES 220R 0402 5%', loaded: 5000 },
  { feeder: 'F16-24mm', component: 'IC ESP32-WROOM-32E', loaded: 500 },
  { feeder: 'F17-8mm', component: 'CAP 100pF 0402 NP0', loaded: 4500 },
  { feeder: 'F18-8mm', component: 'RES 47K 0402 1%', loaded: 5000 },
  { feeder: 'F19-12mm', component: 'TRANS MMBT3904 SOT-23', loaded: 1800 },
  { feeder: 'F20-8mm', component: 'IND 10uH 0603 SMD', loaded: 2500 },
  { feeder: 'F21-8mm', component: 'CAP 2.2uF 0402 X5R', loaded: 4000 },
  { feeder: 'F22-8mm', component: 'RES 330R 0402 5%', loaded: 5000 },
  { feeder: 'F23-16mm', component: 'CRYSTAL 8MHz 5032', loaded: 800 },
  { feeder: 'F24-8mm', component: 'RES 0R 0402 Jumper', loaded: 5000 },
  { feeder: 'F25-12mm', component: 'IC AMS1117-3.3 SOT-223', loaded: 1000 },
];

// ─── STATE ──────────────────────────────────────────
let uphChart = null;
let currentUPH = [];
let feederState = [];
let refreshTimer = null;
let refreshProgress = 0;

// ─── INITIALIZE ─────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  setupTheme();
  setupFullscreen();
  startLiveClock();
  initChart();
  generateData();
  renderAll();
  startAutoRefresh();
});

// ─── THEME & FULLSCREEN ─────────────────────────────
function setupTheme() {
  const toggleBtn = document.getElementById('theme-toggle');
  
  toggleBtn.addEventListener('click', () => {
    const root = document.documentElement;
    if (root.getAttribute('data-theme') === 'dark') {
      root.removeAttribute('data-theme');
      toggleBtn.textContent = '🌙';
      toggleBtn.title = 'Switch to Dark Theme';
    } else {
      root.setAttribute('data-theme', 'dark');
      toggleBtn.textContent = '☀️';
      toggleBtn.title = 'Switch to Light Theme';
    }
  });
}

function setupFullscreen() {
  const fsBtn = document.getElementById('fs-toggle');
  const overlay = document.getElementById('fs-prompt');
  const btnEnter = document.getElementById('btn-enter-fs');
  const btnSkip = document.getElementById('btn-dismiss-fs');

  // Toggle button in header
  fsBtn.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => console.error(err));
    } else {
      document.exitFullscreen();
    }
  });

  // Prompt Overlay buttons
  btnEnter.addEventListener('click', () => {
    document.documentElement.requestFullscreen().catch(err => console.error(err));
    overlay.classList.add('hidden');
  });

  btnSkip.addEventListener('click', () => {
    overlay.classList.add('hidden');
  });

  // Update header icon based on state
  document.addEventListener('fullscreenchange', () => {
    if (document.fullscreenElement) {
      fsBtn.textContent = '⛌';
      fsBtn.title = 'Exit Fullscreen';
      overlay.classList.add('hidden'); // Ensure prompt is hidden if entered via F11 or other means
    } else {
      fsBtn.textContent = '⛶';
      fsBtn.title = 'Enter Fullscreen';
    }
  });
}

// ─── LIVE CLOCK ─────────────────────────────────────
function startLiveClock() {
  const update = () => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-IN', {
      hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
    });
    const dateStr = now.toLocaleDateString('en-IN', {
      weekday: 'short', day: '2-digit', month: 'short', year: 'numeric'
    });
    document.getElementById('live-time').textContent = timeStr;
    document.getElementById('live-date').textContent = dateStr;
  };
  update();
  setInterval(update, 1000);
}

// ─── CHART INITIALIZATION ───────────────────────────
function initChart() {
  const ctx = document.getElementById('uph-chart').getContext('2d');

  uphChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: TIME_SLOTS,
      datasets: [
        {
          label: 'Actual UPH',
          data: new Array(CONFIG.totalShiftHours).fill(0),
          backgroundColor: new Array(CONFIG.totalShiftHours).fill('rgba(45,206,137,0.7)'),
          borderColor: new Array(CONFIG.totalShiftHours).fill('rgba(45,206,137,1)'),
          borderWidth: 2,
          borderRadius: 6,
          borderSkipped: false,
          barPercentage: 0.7,
          categoryPercentage: 0.8,
        },
        {
          label: 'Target UPH',
          type: 'line',
          data: new Array(CONFIG.totalShiftHours).fill(CONFIG.targetUPH),
          borderColor: '#2bfff2',
          borderWidth: 2,
          borderDash: [8, 4],
          pointRadius: 0,
          pointHoverRadius: 4,
          pointHoverBackgroundColor: '#2bfff2',
          fill: false,
          order: 0,
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 800,
        easing: 'easeOutQuart',
      },
      interaction: {
        mode: 'index',
        intersect: false,
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(13,19,33,0.95)',
          titleColor: '#f0f4f8',
          bodyColor: '#a5b4fc',
          borderColor: 'rgba(94,114,228,0.3)',
          borderWidth: 1,
          cornerRadius: 8,
          padding: 12,
          titleFont: { size: 13, weight: '700' },
          bodyFont: { size: 12 },
          callbacks: {
            title: (items) => `⏰ ${items[0].label}`,
            label: (item) => {
              if (item.datasetIndex === 0) {
                return `  Actual UPH: ${item.raw}`;
              }
              return `  Target UPH: ${item.raw}`;
            },
            afterBody: (items) => {
              const actual = items[0].raw;
              const target = CONFIG.targetUPH;
              const diff = actual - target;
              const pct = ((actual / target) * 100).toFixed(1);
              const icon = diff >= 0 ? '✅' : '⚠️';
              return `\n  ${icon} Performance: ${pct}%  (${diff >= 0 ? '+' : ''}${diff})`;
            }
          }
        }
      },
      scales: {
        x: {
          grid: { color: 'rgba(255,255,255,0.04)', drawBorder: false },
          ticks: {
            color: '#8892a4',
            font: { size: 11, weight: '600' },
            maxRotation: 45,
            minRotation: 0,
          }
        },
        y: {
          beginAtZero: true,
          suggestedMax: CONFIG.targetUPH * 1.4,
          grid: { color: 'rgba(255,255,255,0.04)', drawBorder: false },
          ticks: {
            color: '#8892a4',
            font: { size: 11, weight: '600' },
            stepSize: 20,
          },
          title: {
            display: true,
            text: 'UPH (Units/Hour)',
            color: '#5a6577',
            font: { size: 11, weight: '600' },
          }
        }
      }
    }
  });
}

// ─── DATA GENERATION ────────────────────────────────

/**
 * Determine how many hourly slots have elapsed based on current time.
 * Shift: 08:30 – 17:30
 */
function getElapsedSlots() {
  const now = new Date();
  const h = now.getHours();
  const m = now.getMinutes();
  const currentMinFromMidnight = h * 60 + m;
  const shiftStartMin = 8 * 60 + 30; // 08:30
  const elapsed = Math.floor((currentMinFromMidnight - shiftStartMin) / 60);
  return Math.max(0, Math.min(elapsed, CONFIG.totalShiftHours));
}

/**
 * Generate mock UPH values with realistic variation.
 * Only fill slots that have elapsed in the shift.
 */
function generateUPHData() {
  const slots = getElapsedSlots();
  const data = [];
  for (let i = 0; i < CONFIG.totalShiftHours; i++) {
    if (i < slots) {
      // Realistic UPH: target ± up to 40%
      const variation = (Math.random() - 0.35) * 0.6; // slight positive bias
      const uph = Math.round(CONFIG.targetUPH * (1 + variation));
      data.push(Math.max(0, uph));
    } else if (i === slots) {
      // Current hour — partial production
      const partial = Math.round(CONFIG.targetUPH * Math.random() * 0.8);
      data.push(partial);
    } else {
      data.push(0); // future hours
    }
  }
  return data;
}

/**
 * Color-code each bar based on performance ratio.
 *   ≥ 100% target → green
 *   60–99% → gradient orange
 *   < 60% → red
 */
function getBarColor(actual, target, alpha = 1) {
  if (actual === 0) return `rgba(30,42,58,${alpha * 0.5})`;
  const ratio = actual / target;
  if (ratio >= 1.0) return `rgba(45,206,137,${alpha})`;
  if (ratio >= 0.85) return `rgba(94,206,100,${alpha})`;
  if (ratio >= 0.7) return `rgba(200,180,60,${alpha})`;
  if (ratio >= 0.55) return `rgba(251,163,64,${alpha})`;
  if (ratio >= 0.4) return `rgba(251,99,64,${alpha})`;
  return `rgba(245,54,92,${alpha})`;
}

/**
 * Generate feeder utilization data with slight random mutation.
 */
function generateFeederData() {
  return FEEDER_DATA.map((f, idx) => {
    // If first load, assign random utilization; otherwise, mutate slightly
    let utilized;
    if (feederState[idx] !== undefined) {
      // Simulate consumption: increase utilized by a small random amount
      const increment = Math.floor(Math.random() * (f.loaded * 0.03));
      utilized = Math.min(f.loaded, feederState[idx].utilized + increment);
    } else {
      // Initial random utilization
      utilized = Math.floor(Math.random() * f.loaded * 0.9);
    }
    const remaining = f.loaded - utilized;
    const remainingPct = (remaining / f.loaded) * 100;

    let remark, remarkClass;
    if (remainingPct >= 60) {
      remark = 'Component Available';
      remarkClass = 'green';
    } else if (remainingPct > 20) {
      remark = 'Material Required';
      remarkClass = 'amber';
    } else {
      remark = 'Splicing Required';
      remarkClass = 'red';
    }

    return {
      feeder: f.feeder,
      component: f.component,
      loaded: f.loaded,
      utilized,
      remaining,
      remainingPct,
      remark,
      remarkClass,
    };
  });
}

function generateData() {
  currentUPH = generateUPHData();
  feederState = generateFeederData();
}

// ─── RENDERING ──────────────────────────────────────

function renderAll() {
  renderChart();
  renderSummary();
  renderTable();
}

/**
 * Update chart data and colors.
 */
function renderChart() {
  const barDS = uphChart.data.datasets[0];
  barDS.data = currentUPH;

  // Color each bar
  barDS.backgroundColor = currentUPH.map(v => getBarColor(v, CONFIG.targetUPH, 0.75));
  barDS.borderColor = currentUPH.map(v => getBarColor(v, CONFIG.targetUPH, 1));

  uphChart.update('default');
}

/**
 * Render work order summary cards and progress.
 */
function renderSummary() {
  const produced = currentUPH.reduce((sum, v) => sum + v, 0);
  const remaining = Math.max(0, CONFIG.dailyTarget - produced);
  const pct = Math.min(100, (produced / CONFIG.dailyTarget) * 100);

  document.getElementById('val-target').textContent = CONFIG.dailyTarget.toLocaleString();
  document.getElementById('val-produced').textContent = produced.toLocaleString();
  document.getElementById('val-remaining').textContent = remaining.toLocaleString();

  // Progress bar
  document.getElementById('progress-fill').style.width = `${pct}%`;
  document.getElementById('progress-pct').textContent = `${pct.toFixed(1)}%`;

  // Change progress bar color based on completion
  const fill = document.getElementById('progress-fill');
  if (pct >= 80) {
    fill.style.background = 'linear-gradient(135deg, #2dce89, #24a06e)';
  } else if (pct >= 50) {
    fill.style.background = 'linear-gradient(135deg, #ffc107, #e6ac00)';
  } else {
    fill.style.background = 'linear-gradient(135deg, #fb6340, #e04e2d)';
  }

  // Mini stats
  document.getElementById('val-target-uph').textContent = CONFIG.targetUPH;
  const filledSlots = currentUPH.filter(v => v > 0).length;
  const avgUPH = filledSlots > 0 ? Math.round(produced / filledSlots) : 0;
  document.getElementById('val-avg-uph').textContent = avgUPH;

  const efficiency = CONFIG.targetUPH > 0 ? ((avgUPH / CONFIG.targetUPH) * 100).toFixed(1) : 0;
  const effEl = document.getElementById('val-efficiency');
  effEl.textContent = `${efficiency}%`;
  effEl.style.color = efficiency >= 95 ? '#2dce89' : efficiency >= 75 ? '#ffc107' : '#f5365c';
}

/**
 * Render feeder/component data table rows.
 */
function renderTable() {
  const tbody = document.getElementById('feeder-tbody');

  // Build HTML
  let html = '';
  feederState.forEach((row, idx) => {
    const delay = (idx * 30); // stagger animation
    html += `
      <tr style="animation-delay: ${delay}ms">
        <td>${idx + 1}</td>
        <td>${row.feeder}</td>
        <td>${row.component}</td>
        <td class="align-right">${row.loaded.toLocaleString()}</td>
        <td class="align-right">${row.utilized.toLocaleString()}</td>
        <td class="align-right ${
          row.remarkClass === 'red' ? 'text-red' :
          row.remarkClass === 'amber' ? 'text-amber' : ''
        }">${row.remaining.toLocaleString()}</td>
        <td>
          <span class="remark-badge ${row.remarkClass}">
            <span class="remark-dot"></span>
            ${row.remark}
          </span>
        </td>
      </tr>
    `;
  });

  tbody.innerHTML = html;
}

// ─── AUTO-REFRESH ───────────────────────────────────

function startAutoRefresh() {
  const interval = CONFIG.refreshIntervalMs;
  const fillEl = document.getElementById('refresh-fill');
  const step = 100; // ms per tick
  let elapsed = 0;

  if (refreshTimer) clearInterval(refreshTimer);

  refreshTimer = setInterval(() => {
    elapsed += step;
    const pct = (elapsed / interval) * 100;
    fillEl.style.width = `${Math.min(100, pct)}%`;

    if (elapsed >= interval) {
      elapsed = 0;
      fillEl.style.width = '0%';
      // Regenerate data & re-render
      generateData();
      renderAll();
      updateTimestamp();
    }
  }, step);
}

function updateTimestamp() {
  const now = new Date();
  const t = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  document.getElementById('last-update').textContent = `Updated ${t}`;
}
