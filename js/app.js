const seed = window.CGEX_SEED;
const state = {
  campaign: { ...seed.campaign },
  advisors: seed.advisors.map((a, i) => ({ ...a, id: "A" + String(i + 1).padStart(3, "0") })),
  daily: [],
  sales: [],
  selected: 0,
  chart: null,
  source: "seed"
};
const $ = id => document.getElementById(id);
const fmt = n => new Intl.NumberFormat("es-PE").format(Number(n) || 0);
const pct = (n, d) => d ? Math.round((n / d) * 1000) / 10 : 0;
function safe(s) { return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function totalSales() { return state.advisors.reduce((s, a) => s + (Number(a.sales) || 0), 0); }
function remainingDailyPace() {
  const end = new Date((state.campaign.end || "") + "T23:59:59");
  if (isNaN(end.getTime())) return "—";
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const days = Math.max(0, Math.ceil((end - today) / 86400000) + 1);
  return days ? (Math.max(0, state.campaign.goal - totalSales()) / days).toFixed(1) : "0";
}
function renderSummary() {
  const sales = totalSales(), goal = Number(state.campaign.goal) || 0;
  const p = pct(sales, goal), pending = Math.max(0, goal - sales);
  $("total-goal").textContent = fmt(goal);
  $("hero-sales").textContent = fmt(sales);
  $("hero-pending").textContent = fmt(pending);
  $("hero-rate").textContent = p.toFixed(1) + "%";
  $("metric-sales").textContent = fmt(sales);
  $("metric-pending").textContent = fmt(pending);
  $("metric-advisors").textContent = state.advisors.length;
  $("metric-daily").textContent = remainingDailyPace();
}
function levelClass(level) { return "level-" + String(level || "sin-nivel").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
function progressClass(p) { return p < 40 ? "progress-red" : p < 70 ? "progress-orange" : "progress-green"; }
function rankRows(arr) { return arr.map((a, i) => { let p = pct(a.sales, a.goal); return `<tr><td>${String(i + 1).padStart(2, "0")}</td><td class="person-cell">${safe(a.name)}</td><td><span class="level-pill ${levelClass(a.level)}">${safe(a.level)}</span></td><td>${fmt(a.goal)}</td><td>${fmt(a.sales)}</td><td>${fmt(Math.max(0, a.goal - a.sales))}</td><td><div class="table-progress ${progressClass(p)}"><div><i style="width:${Math.min(100, p)}%"></i></div><b>${p.toFixed(1)}%</b></div></td></tr>`; }).join(""); }
function renderOverview() {
  let level = $("overview-level-filter").value;
  let sorted = [...state.advisors].filter(a => !level || a.level === level).sort((a, b) => pct(b.sales, b.goal) - pct(a.sales, a.goal));
  $("overview-ranking").innerHTML = rankRows(sorted) || '<tr><td colspan="7" class="empty-row">No hay asesores para este nivel.</td></tr>';
}
function populateFilters() {
  let levels = [...new Set(state.advisors.map(a => a.level).filter(Boolean))].sort();
  $("level-filter").innerHTML = '<option value="">Todos los niveles</option>' + levels.map(l => `<option>${safe(l)}</option>`).join("");
  $("overview-level-filter").innerHTML = '<option value="">Todos</option>' + levels.map(l => `<option value="${safe(l)}">${safe(l)}</option>`).join("");
  let options = state.advisors.map(a => `<option value="${safe(a.id)}">${safe(a.name)}</option>`).join("");
  $("sales-advisor-filter").innerHTML = '<option value="">Todos los asesores</option>' + options;
  $("capture-advisor").innerHTML = '<option value="">Seleccionar asesor</option>' + options;
}
function getFiltered() {
  let q = $("advisor-query").value.trim().toLowerCase(), level = $("level-filter").value, status = $("status-filter").value;
  return state.advisors.filter(a => (!q || a.name.toLowerCase().includes(q)) && (!level || a.level === level) && (!status || a.status === status));
}
function renderAdvisorList() {
  let arr = getFiltered(); $("filtered-count").textContent = arr.length + " registros";
  let active = state.advisors.filter(a => a.status === "Activo").length, inactive = state.advisors.filter(a => a.status === "Inactivo").length, pending = state.advisors.filter(a => a.status === "Por validar").length;
  $("advisor-summary").innerHTML = `<article class="summary-card summary-total"><small>TOTAL ASESORES</small><strong>${state.advisors.length}</strong></article><article class="summary-card summary-active"><small>ACTIVOS</small><strong>${active}</strong></article><article class="summary-card summary-inactive"><small>INACTIVOS</small><strong>${inactive}</strong></article><article class="summary-card summary-pending"><small>POR VALIDAR</small><strong>${pending}</strong></article>`;
  $("advisor-cards").innerHTML = arr.map(a => `<button class="advisor-item ${a.id === state.advisors[state.selected]?.id ? "selected" : ""}" data-id="${safe(a.id)}"><span><strong>${safe(a.name)}</strong><small><i class="level-pill ${levelClass(a.level)}">${safe(a.level)}</i> <i class="status-text">${safe(a.status)}</i></small></span><em class="advisor-progress-indicator ${progressClass(pct(a.sales, a.goal))}" title="Avance: ${pct(a.sales, a.goal).toFixed(1)}%" aria-label="Avance: ${pct(a.sales, a.goal).toFixed(1)}%"></em></button>`).join("") || '<div class="detail-empty">No hay asesores para los filtros seleccionados.</div>';
  document.querySelectorAll(".advisor-item").forEach(b => b.addEventListener("click", () => { state.selected = state.advisors.findIndex(a => a.id === b.dataset.id); renderAdvisorList(); renderAdvisorDetail(); }));
}
function renderAdvisorDetail() {
  let a = state.advisors[state.selected]; if (!a) return;
  let p = pct(a.sales, a.goal), pc = progressClass(p);
  $("detail-name").textContent = a.name; $("detail-level").textContent = a.level; $("detail-level").className = "level-pill " + levelClass(a.level);
  $("detail-status").textContent = a.status; $("detail-rate").textContent = p.toFixed(1) + "%"; $("detail-rate").className = "detail-percent " + pc;
  $("detail-goal").textContent = fmt(a.goal); $("detail-goal").className = "kpi-goal";
  $("detail-sales").textContent = fmt(a.sales); $("detail-sales").className = "kpi-sales";
  $("detail-pending").textContent = fmt(Math.max(0, a.goal - a.sales)); $("detail-pending").className = "kpi-pending";
  $("detail-progress-label").textContent = p.toFixed(1) + "%"; $("detail-progress-label").className = pc;
  $("detail-progress").style.width = Math.min(100, p) + "%"; $("detail-progress").className = pc;
  $("detail-tip").textContent = a.status === "Por validar" ? "El estado de actividad no está indicado expresamente en la hoja de metas. Debe confirmarse antes de publicar el filtro de activos." : (p >= 100 ? "Meta individual alcanzada." : `Restan ${Math.max(0, a.goal - a.sales)} ventas para alcanzar su objetivo.`);
}
function renderDailyChart() {
  const points = state.daily || [];
  const hasData = points.some(p => Number(p.sales) > 0);
  $("daily-empty").hidden = hasData;
  $("daily-chart").hidden = !hasData;
  if (!hasData || !window.Chart) { if (state.chart) { state.chart.destroy(); state.chart = null; } return; }
  const labels = points.map(p => { const d = new Date(p.date + "T12:00:00"); return isNaN(d) ? p.date : d.toLocaleDateString("es-PE", { day: "2-digit", month: "2-digit" }); });
  const values = points.map(p => Number(p.sales) || 0);
  if (state.chart) state.chart.destroy();
  state.chart = new Chart($("daily-chart"), {
    type: "bar",
    data: { labels, datasets: [{ label: "Ventas", data: values, borderWidth: 0, borderRadius: 5 }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } }
  });
}
function renderSales() {
  let q = $("sales-query").value.trim().toLowerCase(), advisor = $("sales-advisor-filter").value, status = $("sales-status-filter").value;
  let rows = state.sales.filter(s => (!q || [s.prospect, s.phone, s.email].join(" ").toLowerCase().includes(q)) && (!advisor || s.advisorId === advisor) && (!status || s.status === status));
  $("sales-total").textContent = rows.length ? `${rows.length} registros encontrados` : "";
  $("sales-body").innerHTML = rows.length ? rows.map(s => `<tr><td>${safe(s.id)}</td><td>${safe(s.date)}</td><td>${safe(s.advisor)}</td><td>${safe(s.prospect)}</td><td>${safe(s.phone)}</td><td>${safe(s.email)}</td><td>${safe(s.city)}</td><td>${safe(s.modality)}</td><td>${safe(s.program)}</td><td>${safe(s.status)}</td></tr>`).join("") : '<tr><td colspan="10" class="empty-row">Todavía no hay registros de ventas individuales conectados. La hoja actual contiene avances consolidados, no el detalle completo de prospectos.</td></tr>';
}
function renderAll() { renderSummary(); populateFilters(); renderOverview(); renderAdvisorList(); renderAdvisorDetail(); renderSales(); renderDailyChart(); }
function show(view) {
  document.querySelectorAll(".screen").forEach(s => s.classList.toggle("active", s.id === "screen-" + view));
  document.querySelectorAll(".nav").forEach(n => n.classList.toggle("active", n.dataset.view === view));
  let titles = { overview: "Dashboard comercial", advisors: "Control de asesores", sales: "Detalle de ventas", capture: "Registrar operación" };
  $("page-title").textContent = titles[view] || "CGEX";
}
function loadFromGoogleSheets() {
  const apiUrl = window.CGEX_CONFIG && window.CGEX_CONFIG.apiUrl;
  if (!apiUrl || apiUrl.indexOf("PEGAR_URL") >= 0) {
    console.info("CGEX: falta configurar la URL de Apps Script. Se muestran los datos locales de respaldo.");
    renderAll(); return;
  }
  const callbackName = "cgexCallback";
  window[callbackName] = function (response) {
    delete window[callbackName];
    const script = document.getElementById("cgex-api-script"); if (script) script.remove();
    if (!response || !response.ok || !response.data) {
      console.error("CGEX: error al leer Google Sheets", response && response.error);
      renderAll(); return;
    }
    const data = response.data;
    state.campaign = data.campaign || state.campaign;
    state.advisors = (data.advisors || []).map((a, i) => ({ ...a, id: a.id || "A" + String(i + 1).padStart(3, "0"), status: a.status || "Por validar" }));
    state.daily = data.daily || [];
    state.source = "google-sheets";
    state.selected = 0;
    renderAll();
    console.info("CGEX: datos cargados desde Google Sheets", data.updatedAt || "");
  };
  const script = document.createElement("script");
  script.id = "cgex-api-script";
  script.src = apiUrl + (apiUrl.includes("?") ? "&" : "?") + "callback=" + callbackName + "&t=" + Date.now();
  script.onerror = function () {
    delete window[callbackName]; script.remove();
    console.error("CGEX: no se pudo conectar con Apps Script. Se mantienen los datos de respaldo.");
    renderAll();
  };
  document.head.appendChild(script);
}

document.querySelectorAll(".nav").forEach(b => b.addEventListener("click", () => show(b.dataset.view)));
document.querySelectorAll("[data-goto]").forEach(b => b.addEventListener("click", () => show(b.dataset.goto)));
["advisor-query", "level-filter", "status-filter"].forEach(id => $(id).addEventListener(id === "advisor-query" ? "input" : "change", renderAdvisorList));
$("overview-level-filter").addEventListener("change", renderOverview);
$("clear-filters").addEventListener("click", () => { $("advisor-query").value = ""; $("level-filter").value = ""; $("status-filter").value = ""; renderAdvisorList(); });
["sales-query", "sales-advisor-filter", "sales-status-filter"].forEach(id => $(id).addEventListener(id === "sales-query" ? "input" : "change", renderSales));
$("refresh").addEventListener("click", loadFromGoogleSheets);
$("capture-form").addEventListener("submit", e => { e.preventDefault(); alert("El registro se habilitará en una etapa posterior. No se envió información."); });
$("export-sales").addEventListener("click", () => { if (!state.sales.length) { alert("No hay ventas detalladas para exportar."); return; } });
renderAll();
loadFromGoogleSheets();
