/**
 * CGEX Dashboard - Conector de solo lectura para la plantilla Fase 1.
 * Lee las pestañas existentes: META POR ASESOR y AVANCE DIARIO.
 * No crea, modifica ni elimina pestañas o registros.
 *
 * Para usarlo: abrir el Google Sheets > Extensiones > Apps Script,
 * pegar este código y desplegar como aplicación web.
 */
function doGet(e) {
  var callback = (e && e.parameter && e.parameter.callback) || "";
  var payload;
  try {
    payload = { ok: true, data: getCgexData_() };
  } catch (err) {
    payload = { ok: false, error: String(err && err.message ? err.message : err) };
  }

  // JSONP permite consultar el servicio desde un dashboard estático
  // (por ejemplo, GitHub Pages) sin depender de CORS.
  if (callback) {
    if (!/^[A-Za-z_$][0-9A-Za-z_$]*$/.test(callback)) {
      return ContentService.createTextOutput("Invalid callback")
        .setMimeType(ContentService.MimeType.TEXT);
    }
    return ContentService.createTextOutput(callback + "(" + JSON.stringify(payload) + ");")
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }

  return ContentService.createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function getCgexData_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error("No se pudo identificar la hoja. Abre Apps Script desde el Google Sheets.");

  var advisorSheet = ss.getSheetByName("META POR ASESOR");
  var dailySheet = ss.getSheetByName("AVANCE DIARIO");
  if (!advisorSheet || !dailySheet) {
    throw new Error("No se encontraron las pestañas META POR ASESOR y/o AVANCE DIARIO.");
  }

  var advisorValues = advisorSheet.getDataRange().getValues();
  if (advisorValues.length < 5) throw new Error("La pestaña META POR ASESOR no contiene filas de asesores.");

  // Encabezados reales de la plantilla: fila 4.
  var headers = advisorValues[3].map(normalizeHeader_);
  var col = {
    name: headers.indexOf("ASESOR"),
    level: headers.indexOf("NIVEL"),
    goal: headers.indexOf("META"),
    initial: headers.indexOf("AVANCE INICIAL"),
    added: headers.indexOf("NUEVAS VENTAS"),
    total: headers.indexOf("AVANCE TOTAL")
  };
  if (col.name < 0 || col.goal < 0 || col.initial < 0) {
    throw new Error("Los encabezados de META POR ASESOR no coinciden con la plantilla Fase 1.");
  }

  var advisors = [];
  for (var r = 4; r < advisorValues.length; r++) {
    var row = advisorValues[r];
    var name = String(row[col.name] || "").trim();
    if (!name || normalizeHeader_(name) === "TOTAL") continue;

    var goal = toNumber_(row[col.goal]);
    var initial = toNumber_(row[col.initial]);
    var added = col.added >= 0 ? toNumber_(row[col.added]) : 0;
    var total = col.total >= 0 && row[col.total] !== "" && row[col.total] !== null
      ? toNumber_(row[col.total]) : initial + added;

    advisors.push({
      id: "A" + String(advisors.length + 1).padStart(3, "0"),
      name: name,
      level: col.level >= 0 ? String(row[col.level] || "") : "",
      goal: goal,
      initialSales: initial,
      newSales: added,
      sales: total,
      status: "Por validar"
    });
  }

  // Fechas de campaña en B2 y D2 de META POR ASESOR.
  var startDate = toIsoDate_(advisorSheet.getRange("B2").getValue());
  var endDate = toIsoDate_(advisorSheet.getRange("D2").getValue());
  var title = String(advisorSheet.getRange("A1").getDisplayValue() || "");
  var campaign = "Tercer tramo";
  if (title.indexOf("|") >= 0) campaign = title.split("|").pop().trim().replace(/^TERCER TRAMO$/i, "Tercer tramo");

  // AVANCE DIARIO: encabezados en fila 4, asesoras desde fila 5.
  var dailyValues = dailySheet.getDataRange().getValues();
  var dailyHeaders = dailyValues[3] || [];
  var daily = [];
  for (var c = 1; c < dailyHeaders.length; c++) {
    var dateValue = dailyHeaders[c];
    if (!(dateValue instanceof Date) || isNaN(dateValue.getTime())) continue;
    var dateIso = toIsoDate_(dateValue);
    var totalForDate = 0;
    for (var dr = 4; dr < dailyValues.length; dr++) {
      var advisorName = String(dailyValues[dr][0] || "").trim();
      if (!advisorName || normalizeHeader_(advisorName).indexOf("TOTAL") === 0) continue;
      totalForDate += toNumber_(dailyValues[dr][c]);
    }
    daily.push({ date: dateIso, sales: totalForDate });
  }

  var goalSum = advisors.reduce(function (sum, a) { return sum + a.goal; }, 0);
  var initialSum = advisors.reduce(function (sum, a) { return sum + a.initialSales; }, 0);
  var newSum = advisors.reduce(function (sum, a) { return sum + a.newSales; }, 0);
  var salesSum = advisors.reduce(function (sum, a) { return sum + a.sales; }, 0);

  return {
    campaign: { name: campaign, start: startDate, end: endDate, goal: goalSum },
    goal: goalSum,
    initialSales: initialSum,
    newSales: newSum,
    sales: salesSum,
    pending: Math.max(0, goalSum - salesSum),
    advisorCount: advisors.length,
    advisors: advisors,
    daily: daily,
    updatedAt: new Date().toISOString()
  };
}

function normalizeHeader_(value) {
  return String(value || "").trim().toUpperCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function toNumber_(value) {
  if (typeof value === "number") return isFinite(value) ? value : 0;
  var parsed = Number(String(value || "").replace(/,/g, "."));
  return isFinite(parsed) ? parsed : 0;
}

function toIsoDate_(value) {
  if (!(value instanceof Date) || isNaN(value.getTime())) return "";
  return Utilities.formatDate(value, SpreadsheetApp.getActive().getSpreadsheetTimeZone(), "yyyy-MM-dd");
}
