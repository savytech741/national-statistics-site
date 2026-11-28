// NaijaStat — Nigeria in Numbers. All rendering is local: no network calls.
// Hash routes: #/ overview, #/population, #/economy, #/states, #/health, #/sources.
import {
  META, HEADLINE, POP_SERIES, GDP_SERIES, POP_YEARLY, INFLATION_SERIES,
  SECTORS, AGE_STRUCTURE, STATES, CENSUS_TOTAL, HEALTH, EDUCATION,
  TRADE_2024, SOURCES, fmt,
} from "./data.js";

const app = document.getElementById("app");
const GREEN = "#0b5d2e", GOLD = "#c9a227", BLUE = "#2f7fb8";
const GREY = "#8a9a90";

/* ---------- canvas charts (hand-rolled, no libraries) ---------- */
function setupCanvas(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth, h = canvas.clientHeight;
  canvas.width = Math.max(1, Math.round(w * dpr));
  canvas.height = Math.max(1, Math.round(h * dpr));
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  return { ctx, w, h };
}
function niceMax(v) {
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / p;
  const steps = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
  return (steps.find((s) => n <= s) ?? 10) * p;
}
function drawBars(canvas, labels, values, opts = {}) {
  const { ctx, w, h } = setupCanvas(canvas);
  const padL = 52, padR = 12, padT = 26, padB = 30;
  const max = niceMax(Math.max(...values) * 1.08);
  const plotW = w - padL - padR, plotH = h - padT - padB;
  const bw = Math.min(64, (plotW / values.length) * 0.62);
  const step = plotW / values.length;
  ctx.clearRect(0, 0, w, h);
  ctx.font = "12px system-ui, sans-serif";
  ctx.fillStyle = "#5c6b62"; ctx.strokeStyle = "#e3e9e3"; ctx.lineWidth = 1;
  for (let g = 0; g <= 4; g++) {
    const y = padT + (plotH * g) / 4;
    const val = max * (1 - g / 4);
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke();
    ctx.textAlign = "right"; ctx.textBaseline = "middle";
    ctx.fillText(opts.format ? opts.format(val) : String(Math.round(val)), padL - 8, y);
  }
  const hits = [];
  values.forEach((v, i) => {
    const bh = (v / max) * plotH;
    const x = padL + step * i + (step - bw) / 2;
    const y = padT + plotH - bh;
    ctx.fillStyle = opts.colours ? opts.colours[i % opts.colours.length] : GREEN;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, bw, bh, [5, 5, 0, 0]); else ctx.rect(x, y, bw, bh);
    ctx.fill();
    ctx.fillStyle = "#1c2420"; ctx.textAlign = "center"; ctx.textBaseline = "bottom";
    ctx.fillText(opts.valueLabel ? opts.valueLabel(v) : fmt(v), x + bw / 2, y - 5);
    ctx.fillStyle = "#5c6b62"; ctx.textBaseline = "top";
    ctx.fillText(labels[i], x + bw / 2, padT + plotH + 8);
    hits.push({ x, y, w: bw, h: bh, label: labels[i], value: v });
  });
  attachTip(canvas, hits, opts.tip || ((b) => `${b.label}: ${fmt(b.value)}`));
}
function drawLine(canvas, labels, values, opts = {}) {
  const { ctx, w, h } = setupCanvas(canvas);
  const padL = 56, padR = 16, padT = 26, padB = 30;
  const min = Math.min(...values), max = Math.max(...values);
  const lo = Math.floor((min * 0.85) / 50) * 50, hi = niceMax(max * 1.05);
  const plotW = w - padL - padR, plotH = h - padT - padB;
  const xAt = (i) => padL + (plotW * i) / (values.length - 1);
  const yAt = (v) => padT + plotH * (1 - (v - lo) / (hi - lo));
  ctx.clearRect(0, 0, w, h);
  ctx.font = "12px system-ui, sans-serif";
  ctx.fillStyle = "#5c6b62"; ctx.strokeStyle = "#e3e9e3"; ctx.lineWidth = 1;
  for (let g = 0; g <= 4; g++) {
    const y = padT + (plotH * g) / 4;
    const val = lo + (hi - lo) * (1 - g / 4);
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke();
    ctx.textAlign = "right"; ctx.textBaseline = "middle";
    ctx.fillText(opts.format ? opts.format(val) : String(Math.round(val)), padL - 8, y);
  }
  ctx.strokeStyle = opts.colour || GREEN; ctx.lineWidth = 3; ctx.lineJoin = "round";
  ctx.beginPath();
  values.forEach((v, i) => (i ? ctx.lineTo(xAt(i), yAt(v)) : ctx.moveTo(xAt(i), yAt(v))));
  ctx.stroke();
  const hits = [];
  values.forEach((v, i) => {
    ctx.fillStyle = opts.colour || GREEN;
    ctx.beginPath(); ctx.arc(xAt(i), yAt(v), 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(xAt(i), yAt(v), 2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#1c2420"; ctx.textAlign = "center"; ctx.textBaseline = "bottom";
    if (i % 2 === 0 || i === values.length - 1) ctx.fillText(opts.valueLabel ? opts.valueLabel(v) : String(v), xAt(i), yAt(v) - 9);
    ctx.fillStyle = "#5c6b62"; ctx.textBaseline = "top";
    ctx.fillText(labels[i], xAt(i), padT + plotH + 8);
    hits.push({ x: xAt(i) - 14, y: yAt(v) - 14, w: 28, h: 28, label: labels[i], value: v });
  });
  attachTip(canvas, hits, opts.tip || ((b) => `${b.label}: ${opts.valueLabel ? opts.valueLabel(b.value) : b.value}`));
}
function drawDonut(canvas, parts) {
  const { ctx, w, h } = setupCanvas(canvas);
  const cx = w / 2, cy = h / 2, r = Math.min(w, h) / 2 - 14, inner = r * 0.58;
  ctx.clearRect(0, 0, w, h);
  let a = -Math.PI / 2;
  const total = parts.reduce((s, p) => s + p.share, 0);
  parts.forEach((p) => {
    const sweep = (p.share / total) * Math.PI * 2;
    ctx.fillStyle = p.colour;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, a, a + sweep); ctx.closePath(); ctx.fill();
    const mid = a + sweep / 2;
    const lx = cx + Math.cos(mid) * (r + inner) / 2, ly = cy + Math.sin(mid) * (r + inner) / 2;
    ctx.fillStyle = "#fff"; ctx.font = "bold 14px system-ui, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(`${p.share}%`, lx, ly);
    a += sweep;
  });
  ctx.fillStyle = "#fff";
  ctx.beginPath(); ctx.arc(cx, cy, inner, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#1c2420"; ctx.font = "bold 15px system-ui, sans-serif";
  ctx.fillText("GDP share", cx, cy - 8);
  ctx.fillStyle = "#5c6b62"; ctx.font = "12px system-ui, sans-serif";
  ctx.fillText("2024, NBS", cx, cy + 10);
}
let tipEl = null;
function attachTip(canvas, hits, fmtTip) {
  canvas.onmousemove = (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left, my = e.clientY - rect.top;
    const hit = hits.find((b) => mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h);
    if (!tipEl) {
      tipEl = document.createElement("div");
      tipEl.style.cssText = "position:fixed;pointer-events:none;background:#083f1f;color:#fff;font-size:13px;padding:5px 9px;border-radius:6px;z-index:50;display:none";
      document.body.appendChild(tipEl);
    }
    if (hit) {
      tipEl.textContent = fmtTip(hit);
      tipEl.style.display = "block";
      tipEl.style.left = `${e.clientX + 12}px`;
      tipEl.style.top = `${e.clientY - 10}px`;
      canvas.style.cursor = "pointer";
    } else {
      tipEl.style.display = "none";
      canvas.style.cursor = "default";
    }
  };
  canvas.onmouseleave = () => { if (tipEl) tipEl.style.display = "none"; };
}

/* ---------- shared bits ---------- */
function kpiCards() {
  return `<div class="grid kpis">${HEADLINE.map((k) => `
    <a class="kpi" href="${k.href}">
      <div class="k-label">${k.label}</div>
      <div class="k-value">${k.value}</div>
      <div class="k-note">${k.note}</div>
      <div class="k-link">See the figures →</div>
    </a>`).join("")}</div>`;
}
function hero(title, lede) {
  return `<div class="hero" style="background:var(--green-dark);color:#fff;margin:0 calc(50% - 50vw);padding-left:calc(50vw - 50% + 20px);padding-right:calc(50vw - 50% + 20px)">
    <h1>${title}</h1><p class="lede">${lede}</p></div>`;
}

/* ---------- Overview ---------- */
function viewOverview() {
  app.innerHTML = `
  ${hero("Nigeria in Numbers",
    `A country of <strong>232.7 million people</strong>, Africa's most populous nation and
     one of its largest economies — explored through the figures its own statistical agencies publish.`)}
  ${kpiCards()}
  <section class="card">
    <h2>How Nigeria has grown</h2>
    <p class="sub">Population at each census, then published estimates. The country has more than quadrupled since independence.</p>
    <canvas id="popChart" class="chart" role="img" aria-label="Bar chart of Nigeria's population at each census and recent estimates"></canvas>
    <p class="source"><b>Sources:</b> 1963, 1991 and 2006 censuses (National Population Commission); 2023 World Bank; 2024 UN World Population Prospects.</p>
  </section>
  <div class="grid two-col">
    <section class="card">
      <h2>GDP, 2015–2023</h2>
      <p class="sub">Nominal GDP in current US dollars. The 2023 fall follows the naira's devaluation, not a smaller economy in naira terms.</p>
      <canvas id="gdpChart" class="chart short" role="img" aria-label="Line chart of Nigeria's GDP 2015 to 2023"></canvas>
      <p class="source"><b>Source:</b> World Bank, World Development Indicators.</p>
    </section>
    <section class="card">
      <h2>What the economy is made of</h2>
      <p class="sub">Shares of real GDP — services do more than half the work; oil is a small share of GDP but most of exports.</p>
      <canvas id="sectorChart" class="chart short" role="img" aria-label="Donut chart of GDP by sector"></canvas>
      <div class="legend">${SECTORS.map((s) => `<span style="--sw:${s.colour}">${s.name} ~${s.share}%</span>`).join("")}</div>
      <p class="source"><b>Source:</b> National Bureau of Statistics, 2024 (rounded shares).</p>
    </section>
  </div>
  <section class="card">
    <h2>Nigeria at a glance</h2>
    <ul class="facts">
      <li><span class="f-k">Land area</span><span class="f-v">${fmt(META.areaKm2)} km²</span></li>
      <li><span class="f-k">Population density (2024)</span><span class="f-v">251.9 people/km²</span></li>
      <li><span class="f-k">Capital (since 1991)</span><span class="f-v">${META.capital}</span></li>
      <li><span class="f-k">Largest city</span><span class="f-v">${META.largestCity}</span></li>
      <li><span class="f-k">States + FCT / local government areas</span><span class="f-v">${META.statesCount} + 1 / ${META.lgas}</span></li>
      <li><span class="f-k">Independence</span><span class="f-v">${META.independence}</span></li>
      <li><span class="f-k">Currency</span><span class="f-v">${META.currency}</span></li>
      <li><span class="f-k">Official language</span><span class="f-v">${META.language}</span></li>
      <li><span class="f-k">Time zone / calling code</span><span class="f-v">${META.timezone} / ${META.callingCode}</span></li>
    </ul>
    <p class="source"><b>Sources:</b> Constitution of the Federal Republic of Nigeria 1999; UN World Population Prospects 2024.</p>
  </section>
  <div class="notice">New here? Start with <a href="#/population">Population</a> for who lives where,
  <a href="#/economy">Economy</a> for what the country earns and spends, and
  <a href="#/states">States</a> to find any of the 36 states and the FCT.</div>`;
  drawBars(document.getElementById("popChart"),
    POP_SERIES.map((d) => String(d.year)), POP_SERIES.map((d) => d.pop),
    { valueLabel: (v) => `${v}m`, tip: (b) => `${b.label}: ${b.value} million (${POP_SERIES.find((d) => String(d.year) === b.label).source})` });
  drawLine(document.getElementById("gdpChart"),
    GDP_SERIES.map((d) => String(d.year)), GDP_SERIES.map((d) => d.gdp),
    { valueLabel: (v) => `$${v}bn`, format: (v) => `$${Math.round(v)}bn`, colour: GREEN });
  drawDonut(document.getElementById("sectorChart"), SECTORS);
}

/* ---------- Population ---------- */
function viewPopulation() {
  const top10 = [...STATES].sort((a, b) => b.pop - a.pop).slice(0, 10);
  app.innerHTML = `
  ${hero("Population",
    `Nigeria is Africa's most populous country — <strong>232.7 million people in 2024</strong> (UN),
     up from 140.4 million counted in the last census, in 2006. The median Nigerian is about 18 years old.`)}
  <div class="grid two-col">
    <section class="card">
      <h2>Who lives here, by age</h2>
      <p class="sub">Nigeria has one of the world's youngest populations: more than four in ten Nigerians are children.</p>
      ${AGE_STRUCTURE.map((a) => `
        <div style="margin:12px 0">
          <div style="display:flex;justify-content:space-between;font-weight:600"><span>${a.group}</span><span>${a.share}%</span></div>
          <div style="background:#eef1ee;border-radius:6px;height:16px;margin-top:4px">
            <div style="width:${a.share}%;background:${GREEN};height:16px;border-radius:6px"></div>
          </div>
        </div>`).join("")}
      <p class="source"><b>Source:</b> World Bank, World Development Indicators, 2023.</p>
    </section>
    <section class="card">
      <h2>Census history</h2>
      <p class="sub">Every census since independence — and why the 2006 count still anchors state figures today.</p>
      <table>
        <thead><tr><th>Year</th><th class="num">Population</th><th>Note</th></tr></thead>
        <tbody>
          <tr><td>1963</td><td class="num">55.7m</td><td>First post-independence census</td></tr>
          <tr><td>1991</td><td class="num">89.0m</td><td>Counted 88,992,220 people</td></tr>
          <tr><td>2006</td><td class="num">140.4m</td><td>Latest census; state table below</td></tr>
          <tr><td>2023</td><td class="num">223.8m</td><td>World Bank estimate</td></tr>
          <tr><td>2024</td><td class="num">232.7m</td><td>UN estimate</td></tr>
        </tbody>
      </table>
      <p class="source"><b>Sources:</b> National Population Commission; World Bank; UN World Population Prospects 2024.</p>
    </section>
  </div>
  <section class="card">
    <h2>The ten most populous states</h2>
    <p class="sub">Kano and Lagos each hold more people than many African countries. Figures are the 2006 census.</p>
    <canvas id="topStates" class="chart" role="img" aria-label="Bar chart of the ten most populous states"></canvas>
    <p class="source"><b>Source:</b> 2006 Census Final Results (NPC, gazetted 2009). <a href="#/states">See all 36 states + FCT →</a></p>
  </section>`;
  drawBars(document.getElementById("topStates"),
    top10.map((s) => s.name), top10.map((s) => s.pop / 1e6),
    { valueLabel: (v) => `${v.toFixed(1)}m`, format: (v) => `${v.toFixed(0)}m`,
      tip: (b) => `${b.label}: ${fmt(top10.find((s) => s.name === b.label).pop)} people (2006 census)` });
}

/* ---------- Economy ---------- */
function viewEconomy() {
  app.innerHTML = `
  ${hero("Economy",
    `Nigeria's economy grew <strong>3.4% in 2024</strong> (NBS) while prices rose 33.2% on average.
     Oil earns most of the foreign exchange; services earn most of the GDP.`)}
  <section class="card">
    <h2>GDP, 2015–2023</h2>
    <p class="sub">Switch between total output and output per person. Both use World Bank figures.</p>
    <div class="controls">
      <span class="toggle-group" role="group" aria-label="GDP measure">
        <button id="gdpTotal" aria-pressed="true">Total GDP ($bn)</button>
        <button id="gdpPc" aria-pressed="false">GDP per person ($)</button>
      </span>
    </div>
    <canvas id="gdpChart2" class="chart" role="img" aria-label="Line chart of GDP"></canvas>
    <p class="source"><b>Source:</b> World Bank, World Development Indicators. Per-person figures divide GDP by the Bank's population series for the same year.</p>
  </section>
  <div class="grid two-col">
    <section class="card">
      <h2>Prices and growth</h2>
      <p class="sub">Inflation is the annual average CPI change; growth is real GDP growth.</p>
      <table>
        <thead><tr><th>Year</th><th class="num">Inflation</th><th class="num">GDP growth</th></tr></thead>
        <tbody>${INFLATION_SERIES.map((d) => `
          <tr><td>${d.year}</td><td class="num ${d.cpi > 20 ? "negative" : ""}">${d.cpi.toFixed(2)}%</td>
          <td class="num ${d.growth < 0 ? "negative" : "positive"}">${d.growth > 0 ? "+" : ""}${d.growth.toFixed(2)}%</td></tr>`).join("")}</tbody>
      </table>
      <p class="source"><b>Source:</b> National Bureau of Statistics, CPI and GDP reports, 2020–2024.</p>
      <h3>Work</h3>
      <p>Unemployment was <strong>5.3%</strong> in Q1 2024 under the NBS's revised methodology
      (which counts subsistence and informal work differently from the old 33% headline of 2020).</p>
      <p class="source"><b>Source:</b> NBS Nigeria Labour Force Survey, Q1 2024.</p>
    </section>
    <section class="card">
      <h2>Trade in 2024</h2>
      <p class="sub">Nigeria sold far more than it bought — on the back of crude oil.</p>
      <ul class="facts">${TRADE_2024.map((t) => `
        <li><span class="f-k">${t.label}</span><span class="f-v">${t.value}</span></li>`).join("")}</ul>
      <p class="source"><b>Source:</b> NBS, Foreign Trade in Goods Statistics, 2024; crude output: OPEC/NUPRC, 2024.</p>
      <h3>Sectors</h3>
      <canvas id="sectorChart2" class="chart short" role="img" aria-label="Donut chart of GDP by sector"></canvas>
      <div class="legend">${SECTORS.map((s) => `<span style="--sw:${s.colour}">${s.name} ~${s.share}%</span>`).join("")}</div>
      <p class="source"><b>Source:</b> NBS, 2024 (rounded shares).</p>
    </section>
  </div>`;
  const years = GDP_SERIES.map((d) => String(d.year));
  const drawTotal = () => drawLine(document.getElementById("gdpChart2"), years,
    GDP_SERIES.map((d) => d.gdp),
    { valueLabel: (v) => `$${v}bn`, format: (v) => `$${Math.round(v)}bn`, colour: GREEN });
  const drawPc = () => drawLine(document.getElementById("gdpChart2"), years,
    GDP_SERIES.map((d, i) => Math.round((d.gdp * 1e9) / (POP_YEARLY[i].pop * 1e6))),
    { valueLabel: (v) => `$${fmt(v)}`, format: (v) => `$${fmt(Math.round(v))}`, colour: BLUE });
  drawTotal();
  drawDonut(document.getElementById("sectorChart2"), SECTORS);
  const bT = document.getElementById("gdpTotal"), bP = document.getElementById("gdpPc");
  bT.onclick = () => { bT.setAttribute("aria-pressed", "true"); bP.setAttribute("aria-pressed", "false"); drawTotal(); };
  bP.onclick = () => { bP.setAttribute("aria-pressed", "true"); bT.setAttribute("aria-pressed", "false"); drawPc(); };
}

/* ---------- States ---------- */
let stateSort = { key: "pop", dir: -1 };
let stateQuery = "";
function stateRows() {
  const q = stateQuery.trim().toLowerCase();
  let rows = STATES.filter((s) =>
    !q || s.name.toLowerCase().includes(q) || s.capital.toLowerCase().includes(q) || s.zone.toLowerCase().includes(q));
  const dir = stateSort.dir;
  rows = [...rows].sort((a, b) => {
    if (stateSort.key === "name" || stateSort.key === "capital" || stateSort.key === "zone")
      return dir * a[stateSort.key].localeCompare(b[stateSort.key]);
    if (stateSort.key === "share") return dir * (a.pop - b.pop);
    return dir * (a[stateSort.key] - b[stateSort.key]);
  });
  return rows;
}
function renderStateTable() {
  const rows = stateRows();
  const max = Math.max(...STATES.map((s) => s.pop));
  document.getElementById("stateCount").textContent =
    rows.length === STATES.length ? `${rows.length} states + FCT` : `${rows.length} of 37 shown`;
  document.getElementById("stateBody").innerHTML = rows.map((s) => `
    <tr>
      <td><strong>${s.name}</strong></td><td>${s.capital}</td><td>${s.zone}</td>
      <td class="num">${fmt(s.pop)}</td>
      <td class="num">${((s.pop / CENSUS_TOTAL) * 100).toFixed(2)}%</td>
      <td><div class="bar-cell"><i style="width:${Math.max(2, (s.pop / max) * 120)}px"></i></div></td>
    </tr>`).join("") || `<tr><td colspan="6">No state matches “${stateQuery}”. Try a state, capital or zone.</td></tr>`;
  document.querySelectorAll("th button.sort").forEach((btn) => {
    btn.textContent = btn.dataset.label + (stateSort.key === btn.dataset.key ? (stateSort.dir === 1 ? " ▲" : " ▼") : "");
  });
}
function viewStates() {
  app.innerHTML = `
  ${hero("States",
    `All <strong>36 states and the Federal Capital Territory</strong>, ranked by the last census.
     Search by state, capital or zone, sort any column, or compare two states head to head.`)}
  <section class="card">
    <h2>Population by state — 2006 census</h2>
    <p class="sub">The 2006 census is the latest full count; its state figures still anchor revenue sharing and representation today.</p>
    <div class="controls">
      <label for="q">Search</label>
      <input type="search" id="q" placeholder="e.g. Kano, Ikeja, South West" value="${stateQuery}" aria-label="Search states">
      <button id="csvBtn" class="ghost">Download table as CSV</button>
      <span id="stateCount" class="hint" role="status"></span>
    </div>
    <div class="table-scroll">
    <table>
      <thead><tr>
        <th><button class="sort" data-key="name" data-label="State"></button></th>
        <th><button class="sort" data-key="capital" data-label="Capital"></button></th>
        <th><button class="sort" data-key="zone" data-label="Zone"></button></th>
        <th class="num"><button class="sort" data-key="pop" data-label="Population"></button></th>
        <th class="num"><button class="sort" data-key="share" data-label="Share"></button></th>
        <th>Share of largest</th>
      </tr></thead>
      <tbody id="stateBody"></tbody>
      <tfoot><tr class="total"><td colspan="3">Nigeria — census total</td><td class="num">${fmt(CENSUS_TOTAL)}</td><td class="num">100.00%</td><td></td></tr></tfoot>
    </table>
    </div>
    <p class="source"><b>Source:</b> 2006 Census Final Results, National Population Commission (Federal Gazette No. 2, Vol. 96, 2 Feb 2009). Shares are computed from the census figures.</p>
  </section>
  <section class="card">
    <h2>Compare two states</h2>
    <p class="sub">Pick any two states and see their census populations side by side.</p>
    <div class="controls">
      <label for="cmpA">State A</label>
      <select id="cmpA">${STATES.map((s) => `<option ${s.name === "Kano" ? "selected" : ""}>${s.name}</option>`).join("")}</select>
      <label for="cmpB">State B</label>
      <select id="cmpB">${STATES.map((s) => `<option ${s.name === "Lagos" ? "selected" : ""}>${s.name}</option>`).join("")}</select>
    </div>
    <div class="compare" id="compareOut"></div>
  </section>`;
  renderStateTable();
  document.getElementById("q").addEventListener("input", (e) => { stateQuery = e.target.value; renderStateTable(); });
  document.querySelectorAll("th button.sort").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (stateSort.key === btn.dataset.key) stateSort.dir *= -1;
      else stateSort = { key: btn.dataset.key, dir: btn.dataset.key === "pop" || btn.dataset.key === "share" ? -1 : 1 };
      renderStateTable();
    });
  });
  document.getElementById("csvBtn").addEventListener("click", () => {
    const head = "State,Capital,Zone,Population 2006,Share %\n";
    const body = stateRows().map((s) =>
      `${s.name},${s.capital},${s.zone},${s.pop},${((s.pop / CENSUS_TOTAL) * 100).toFixed(2)}`).join("\n");
    const url = URL.createObjectURL(new Blob([head + body], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url; a.download = "nigeria-states-2006-census.csv"; a.click();
    URL.revokeObjectURL(url);
  });
  const renderCompare = () => {
    const a = STATES.find((s) => s.name === document.getElementById("cmpA").value);
    const b = STATES.find((s) => s.name === document.getElementById("cmpB").value);
    const diff = a.pop - b.pop;
    document.getElementById("compareOut").innerHTML = [a, b].map((s) => `
      <div class="vs"><h4>${s.name}</h4>
        <div class="big">${fmt(s.pop)}</div>
        <div>Capital: ${s.capital} · ${s.zone}</div>
        <div>Share of Nigeria: ${((s.pop / CENSUS_TOTAL) * 100).toFixed(2)}%</div>
      </div>`).join("") + `
      <p style="grid-column:1/-1;margin:0" class="hint">${a.name === b.name
        ? "Pick two different states to compare them."
        : `${a.name} has <strong>${fmt(Math.abs(diff))}</strong> ${diff > 0 ? "more" : "fewer"} people than ${b.name} — ${diff === 0 ? "" : `${(Math.abs(diff) / Math.min(a.pop, b.pop) * 100).toFixed(1)}% ${diff > 0 ? "more" : "less"} than ${b.name}.`}`}</p>`;
  };
  document.getElementById("cmpA").addEventListener("change", renderCompare);
  document.getElementById("cmpB").addEventListener("change", renderCompare);
  renderCompare();
}

/* ---------- Health & Education ---------- */
function viewHealth() {
  app.innerHTML = `
  ${hero("Health & Education",
    `Nigeria's people are young and growing fast — and its health and schooling figures show
     how far services still have to go: life expectancy <strong>52.7 years</strong>, adult literacy <strong>62%</strong>.`)}
  <div class="grid two-col">
    <section class="card">
      <h2>Health</h2>
      <ul class="facts">${HEALTH.map((h) => `
        <li><span class="f-k">${h.label}<br><small>${h.source}</small></span><span class="f-v">${h.value}</span></li>`).join("")}</ul>
      <p class="source">Life expectancy and fertility: World Bank 2023. Child deaths: UN IGME 2023. Maternal deaths: WHO 2020. HIV: UNAIDS 2023. Immunisation: WHO/UNICEF 2023.</p>
    </section>
    <section class="card">
      <h2>Education &amp; people</h2>
      <ul class="facts">${EDUCATION.map((h) => `
        <li><span class="f-k">${h.label}<br><small>${h.source}</small></span><span class="f-v">${h.value}</span></li>`).join("")}</ul>
      <p class="source">Literacy: UNESCO 2018. Out-of-school children: UNICEF 2022. Median age: UN 2024. Urban share: World Bank 2023.</p>
      <h3>Reading the numbers</h3>
      <p>About <strong>18.3 million children</strong> were out of school in 2022 (UNICEF) — one of the
      world's largest out-of-school populations — while the country adds roughly 5 million people a year.
      Every year of schooling and every point of life expectancy is a statistic with a queue of people behind it.</p>
    </section>
  </div>`;
}

/* ---------- Data & Sources ---------- */
function viewSources() {
  app.innerHTML = `
  ${hero("Data & Sources",
    `Where every number on this site comes from. Figures are shown <strong>as published</strong>;
     where a figure is rounded it is marked with ~, and nothing is estimated by this site.`)}
  <section class="card">
    <h2>Sources</h2>
    <table>
      <thead><tr><th>Figures</th><th>Publisher</th><th>Publication</th></tr></thead>
      <tbody>${SOURCES.map((s) => `<tr><td>${s.figure}</td><td>${s.publisher}</td><td>${s.ref}</td></tr>`).join("")}</tbody>
    </table>
  </section>
  <section class="card">
    <h2>Method &amp; notes</h2>
    <ul class="facts">
      <li><span class="f-k">State populations</span><span class="f-v">2006 census final results, gazetted 2009</span></li>
      <li><span class="f-k">National population</span><span class="f-v">World Bank 2023; UN estimate 2024</span></li>
      <li><span class="f-k">GDP &amp; GDP per person</span><span class="f-v">World Bank current US$; per-person divides by the Bank's population</span></li>
      <li><span class="f-k">Inflation &amp; growth</span><span class="f-v">NBS annual averages, 2020–2024</span></li>
      <li><span class="f-k">Sector shares</span><span class="f-v">NBS 2024, rounded to whole percent</span></li>
      <li><span class="f-k">Unemployment</span><span class="f-v">NBS revised methodology (Labour Force Survey)</span></li>
    </ul>
    <p class="source">NaijaStat is an independent explorer. It is not affiliated with the National Bureau of
    Statistics, the National Population Commission, the World Bank or the United Nations. Figures were
    collected from their published reports in November 2026; newer releases supersede them.</p>
    <p><a href="#/">← Back to the overview</a></p>
  </section>`;
}

/* ---------- Router ---------- */
const ROUTES = {
  "/": viewOverview, "/population": viewPopulation, "/economy": viewEconomy,
  "/states": viewStates, "/health": viewHealth, "/sources": viewSources,
};
const NAV = { "/": "overview", "/population": "population", "/economy": "economy", "/states": "states", "/health": "health", "/sources": "sources" };
function render() {
  const path = (location.hash.replace(/^#/, "") || "/").split("?")[0];
  const view = ROUTES[path] || viewOverview;
  window.__shotReady = false;
  view();
  document.querySelectorAll("nav.mainnav a").forEach((a) =>
    a.classList.toggle("active", a.dataset.nav === (NAV[path] || "overview")));
  document.title = `NaijaStat — Nigeria in Numbers${path === "/" ? "" : " · " + (NAV[path] || "")}`;
  window.scrollTo(0, 0);
  requestAnimationFrame(() => { window.__shotReady = true; });
}
window.addEventListener("hashchange", render);
render();
