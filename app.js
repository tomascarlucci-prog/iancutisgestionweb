const STORAGE_KEY = "nano_system_ian_cutis_v1";
const APPOINTMENTS_KEY = "nano_system_ian_cutis_turnos_v1";

// Elementos del DOM - Calendario y Pestañas
const datePicker = document.getElementById("datePicker");
const btnPrevDay = document.getElementById("btnPrevDay");
const btnNextDay = document.getElementById("btnNextDay");
const btnToday = document.getElementById("btnToday");
const selectedDateLabel = document.getElementById("selectedDateLabel");

const tabCaja = document.getElementById("tabCaja");
const tabTurnos = document.getElementById("tabTurnos");
const tabTurnosBadge = document.getElementById("tabTurnosBadge");
const viewCaja = document.getElementById("viewCaja");
const viewTurnos = document.getElementById("viewTurnos");

// Elementos del DOM - Caja
const dayTotalEl = document.getElementById("dayTotal");
const dayCashEl = document.getElementById("dayCash");
const dayTransferEl = document.getElementById("dayTransfer");
const dayCountEl = document.getElementById("dayCount");

const monthNameTitleEl = document.getElementById("monthNameTitle");
const monthTotalEl = document.getElementById("monthTotal");
const monthCashEl = document.getElementById("monthCash");
const monthTransferEl = document.getElementById("monthTransfer");
const monthCountEl = document.getElementById("monthCount");

const paymentForm = document.getElementById("paymentForm");
const amountInput = document.getElementById("amountInput");
const noteInput = document.getElementById("noteInput");
const transactionsList = document.getElementById("transactionsList");
const listBadge = document.getElementById("listBadge");

// Elementos del DOM - Turnos
const appointmentForm = document.getElementById("appointmentForm");
const apptTimeInput = document.getElementById("apptTimeInput");
const apptClientInput = document.getElementById("apptClientInput");
const apptPriceInput = document.getElementById("apptPriceInput");
const apptServiceInput = document.getElementById("apptServiceInput");
const appointmentsList = document.getElementById("appointmentsList");
const apptDayBadge = document.getElementById("apptDayBadge");
const upcomingList = document.getElementById("upcomingList");
const upcomingBadge = document.getElementById("upcomingBadge");

// Modal Cobrar Turno
const collectModal = document.getElementById("collectModal");
const btnCloseCollectModal = document.getElementById("btnCloseCollectModal");
const collectSummaryText = document.getElementById("collectSummaryText");
const collectForm = document.getElementById("collectForm");
const collectAmountInput = document.getElementById("collectAmountInput");
let collectingApptId = null;

// Respaldo e Instalación
const btnExport = document.getElementById("btnExport");
const importFile = document.getElementById("importFile");
const btnInstall = document.getElementById("btnInstall");

// Fecha local actual en formato YYYY-MM-DD
function getTodayLocalString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Hora local actual en formato HH:MM
function getCurrentTimeString() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

function formatMoney(value) {
  return "$" + Number(value).toLocaleString("es-AR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  });
}

function formatShortDate(dateStr) {
  const [year, month, day] = dateStr.split("-").map(Number);
  const d = new Date(year, month - 1, day);
  return d.toLocaleDateString("es-AR", {
    weekday: "short",
    day: "numeric",
    month: "short"
  });
}

// Almacenamiento Caja
function getRecords() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error("Error leyendo caja:", e);
    return [];
  }
}

function saveRecords(records) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

// Almacenamiento Turnos
function getAppointments() {
  try {
    const raw = localStorage.getItem(APPOINTMENTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error("Error leyendo turnos:", e);
    return [];
  }
}

function saveAppointments(appointments) {
  localStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(appointments));
}

// Cambio de pestañas
function switchTab(target) {
  if (target === "turnos") {
    tabTurnos.classList.add("active");
    tabCaja.classList.remove("active");
    viewTurnos.classList.remove("hidden");
    viewCaja.classList.add("hidden");
  } else {
    tabCaja.classList.add("active");
    tabTurnos.classList.remove("active");
    viewCaja.classList.remove("hidden");
    viewTurnos.classList.add("hidden");
  }
}

tabCaja.addEventListener("click", () => switchTab("caja"));
tabTurnos.addEventListener("click", () => switchTab("turnos"));

// Etiquetas de fecha
function updateDateLabels(dateStr) {
  const [year, month, day] = dateStr.split("-").map(Number);
  const dateObj = new Date(year, month - 1, day);

  selectedDateLabel.textContent = dateObj.toLocaleDateString("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "short"
  });

  monthNameTitleEl.textContent = dateObj.toLocaleDateString("es-AR", {
    month: "long",
    year: "numeric"
  });
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// Renderizar todo (Caja + Turnos)
function render() {
  const selectedDate = datePicker.value || getTodayLocalString();
  const selectedYearMonth = selectedDate.slice(0, 7);
  updateDateLabels(selectedDate);

  renderCaja(selectedDate, selectedYearMonth);
  renderTurnos(selectedDate);
}

function renderCaja(selectedDate, selectedYearMonth) {
  const allRecords = getRecords();

  let dayCash = 0;
  let dayTransfer = 0;
  const dayRecords = [];

  let monthCash = 0;
  let monthTransfer = 0;
  let monthCount = 0;

  allRecords.forEach((item) => {
    const amount = Number(item.amount) || 0;

    if (item.date && item.date.startsWith(selectedYearMonth)) {
      monthCount++;
      if (item.method === "efectivo") {
        monthCash += amount;
      } else {
        monthTransfer += amount;
      }
    }

    if (item.date === selectedDate) {
      dayRecords.push(item);
      if (item.method === "efectivo") {
        dayCash += amount;
      } else {
        dayTransfer += amount;
      }
    }
  });

  const dayTotal = dayCash + dayTransfer;
  dayTotalEl.textContent = formatMoney(dayTotal);
  dayCashEl.textContent = formatMoney(dayCash);
  dayTransferEl.textContent = formatMoney(dayTransfer);
  dayCountEl.textContent = `${dayRecords.length} ${dayRecords.length === 1 ? "servicio registrado" : "servicios registrados"}`;

  const monthTotal = monthCash + monthTransfer;
  monthTotalEl.textContent = formatMoney(monthTotal);
  monthCashEl.textContent = formatMoney(monthCash);
  monthTransferEl.textContent = formatMoney(monthTransfer);
  monthCountEl.textContent = monthCount;

  listBadge.textContent = `${dayRecords.length} ${dayRecords.length === 1 ? "registro" : "registros"}`;
  transactionsList.innerHTML = "";

  if (dayRecords.length === 0) {
    transactionsList.innerHTML = `<li class="empty-msg">No hay ingresos cargados en esta fecha.</li>`;
    return;
  }

  dayRecords.slice().reverse().forEach((tx) => {
    const li = document.createElement("li");
    li.className = `tx-item ${tx.method}`;

    const methodText = tx.method === "efectivo" ? "💵 Efectivo" : "📲 Transferencia";
    const noteText = tx.note ? tx.note : "Servicio / Atención";

    li.innerHTML = `
      <div class="tx-info">
        <div class="tx-top">
          <span class="tx-time">🕒 ${escapeHtml(tx.time)} hs</span>
          <span class="tx-method-tag ${tx.method}">${methodText}</span>
        </div>
        <span class="tx-note">${escapeHtml(noteText)}</span>
      </div>
      <div class="tx-right">
        <span class="tx-amount">${formatMoney(tx.amount)}</span>
        <button class="btn-delete" type="button" title="Eliminar registro" data-id="${tx.id}">✕</button>
      </div>
    `;
    transactionsList.appendChild(li);
  });
}

function renderTurnos(selectedDate) {
  const allAppts = getAppointments();
  const todayStr = getTodayLocalString();

  // Turnos del día seleccionado ordenados por hora
  const dayAppts = allAppts
    .filter((a) => a.date === selectedDate)
    .sort((a, b) => (a.time || "").localeCompare(b.time || ""));

  const activeDayCount = dayAppts.filter((a) => a.status !== "cancelado").length;
  tabTurnosBadge.textContent = activeDayCount;
  apptDayBadge.textContent = `${dayAppts.length} ${dayAppts.length === 1 ? "turno" : "turnos"}`;

  appointmentsList.innerHTML = "";

  if (dayAppts.length === 0) {
    appointmentsList.innerHTML = `<li class="empty-msg">No hay turnos agendados para esta fecha.</li>`;
  } else {
    dayAppts.forEach((appt) => {
      const status = appt.status || "pendiente";
      const statusLabel =
        status === "cobrado" ? "✅ Cobrado" :
        status === "cancelado" ? "🚫 Cancelado" : "⏳ Pendiente";

      const serviceText = appt.service ? appt.service : "Servicio / Atención";
      const priceText = Number(appt.price) > 0 ? ` • Est. ${formatMoney(appt.price)}` : "";

      const li = document.createElement("li");
      li.className = `tx-item ${status}`;

      li.innerHTML = `
        <div class="tx-info">
          <div class="tx-top">
            <span class="tx-time">🕒 ${escapeHtml(appt.time)} hs</span>
            <span class="tx-client">${escapeHtml(appt.client)}</span>
            <span class="status-pill ${status}">${statusLabel}</span>
          </div>
          <span class="tx-note">${escapeHtml(serviceText)}${priceText}</span>
        </div>
        <div class="tx-right">
          ${status === "pendiente" ? `<button class="btn-collect" type="button" data-action="collect" data-id="${appt.id}">💰 Cobrar</button>` : ""}
          ${status === "pendiente" ? `<button class="btn-cancel-appt" type="button" title="Cancelar turno" data-action="cancel" data-id="${appt.id}">🚫</button>` : ""}
          <button class="btn-delete" type="button" title="Borrar turno" data-action="delete" data-id="${appt.id}">✕</button>
        </div>
      `;
      appointmentsList.appendChild(li);
    });
  }

  // Próximos turnos pendientes desde hoy en adelante
  const upcoming = allAppts
    .filter((a) => a.date >= todayStr && (a.status || "pendiente") === "pendiente")
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
    .slice(0, 15);

  upcomingBadge.textContent = `${upcoming.length} ${upcoming.length === 1 ? "próximo" : "próximos"}`;
  upcomingList.innerHTML = "";

  if (upcoming.length === 0) {
    upcomingList.innerHTML = `<li class="empty-msg">No hay turnos próximos pendientes.</li>`;
  } else {
    upcoming.forEach((appt) => {
      const li = document.createElement("li");
      li.className = "tx-item pendiente upcoming-item";
      li.dataset.date = appt.date;
      const serviceText = appt.service ? ` • ${appt.service}` : "";
      li.innerHTML = `
        <div class="tx-info">
          <div class="tx-top">
            <span class="tx-time">📅 ${formatShortDate(appt.date)} • ${escapeHtml(appt.time)} hs</span>
            <span class="tx-client">${escapeHtml(appt.client)}</span>
          </div>
          <span class="tx-note">Tocá para ir a ese día${escapeHtml(serviceText)}</span>
        </div>
      `;
      upcomingList.appendChild(li);
    });
  }
}

// Navegación del calendario
function shiftDay(offset) {
  const [year, month, day] = datePicker.value.split("-").map(Number);
  const d = new Date(year, month - 1, day + offset);
  const newYear = d.getFullYear();
  const newMonth = String(d.getMonth() + 1).padStart(2, "0");
  const newDay = String(d.getDate()).padStart(2, "0");
  datePicker.value = `${newYear}-${newMonth}-${newDay}`;
  render();
}

datePicker.addEventListener("change", render);
btnPrevDay.addEventListener("click", () => shiftDay(-1));
btnNextDay.addEventListener("click", () => shiftDay(1));
btnToday.addEventListener("click", () => {
  datePicker.value = getTodayLocalString();
  render();
});

// Cargar cobro manual en Caja
paymentForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const amount = parseFloat(amountInput.value);
  if (isNaN(amount) || amount <= 0) return;

  const method = document.querySelector('input[name="paymentMethod"]:checked').value;
  const note = noteInput.value.trim();
  const selectedDate = datePicker.value || getTodayLocalString();

  const records = getRecords();
  records.push({
    id: Date.now(),
    date: selectedDate,
    time: getCurrentTimeString(),
    amount: amount,
    method: method,
    note: note
  });
  saveRecords(records);

  amountInput.value = "";
  noteInput.value = "";
  render();
});

// Eliminar registro de Caja
transactionsList.addEventListener("click", (e) => {
  const btn = e.target.closest(".btn-delete");
  if (!btn) return;

  const id = Number(btn.dataset.id);
  if (confirm("¿Seguro que querés borrar este ingreso de caja?")) {
    saveRecords(getRecords().filter((item) => item.id !== id));
    render();
  }
});

// Agendar nuevo turno
appointmentForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const time = apptTimeInput.value;
  const client = apptClientInput.value.trim();
  if (!time || !client) return;

  const price = parseFloat(apptPriceInput.value) || 0;
  const service = apptServiceInput.value.trim();
  const selectedDate = datePicker.value || getTodayLocalString();

  const appts = getAppointments();
  appts.push({
    id: Date.now(),
    date: selectedDate,
    time: time,
    client: client,
    service: service,
    price: price,
    status: "pendiente"
  });
  saveAppointments(appts);

  apptClientInput.value = "";
  apptPriceInput.value = "";
  apptServiceInput.value = "";
  render();
});

// Acciones en la lista de Turnos (Cobrar / Cancelar / Borrar)
appointmentsList.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;

  const id = Number(btn.dataset.id);
  const action = btn.dataset.action;
  const appts = getAppointments();
  const appt = appts.find((item) => item.id === id);
  if (!appt) return;

  if (action === "collect") {
    collectingApptId = id;
    const detail = appt.service ? `${appt.service} - ${appt.client}` : appt.client;
    collectSummaryText.textContent = `${appt.time} hs • ${detail}`;
    collectAmountInput.value = Number(appt.price) > 0 ? appt.price : "";
    collectModal.classList.remove("hidden");
    setTimeout(() => collectAmountInput.focus(), 50);
  } else if (action === "cancel") {
    if (confirm(`¿Marcar el turno de ${appt.client} como cancelado?`)) {
      appt.status = "cancelado";
      saveAppointments(appts);
      render();
    }
  } else if (action === "delete") {
    if (confirm(`¿Eliminar el turno de ${appt.client} de la agenda?`)) {
      saveAppointments(appts.filter((item) => item.id !== id));
      render();
    }
  }
});

// Saltar a la fecha al tocar un turno próximo
upcomingList.addEventListener("click", (e) => {
  const item = e.target.closest(".upcoming-item");
  if (!item || !item.dataset.date) return;
  datePicker.value = item.dataset.date;
  render();
});

// Confirmar cobro desde el modal de Turno -> Caja
collectForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const amount = parseFloat(collectAmountInput.value);
  if (isNaN(amount) || amount <= 0) return;

  const method = document.querySelector('input[name="collectMethod"]:checked').value;
  const appts = getAppointments();
  const appt = appts.find((item) => item.id === collectingApptId);

  if (appt) {
    const note = appt.service ? `${appt.service} - ${appt.client}` : appt.client;
    const records = getRecords();
    records.push({
      id: Date.now(),
      date: appt.date,
      time: getCurrentTimeString(),
      amount: amount,
      method: method,
      note: note
    });
    saveRecords(records);

    appt.status = "cobrado";
    appt.price = amount;
    saveAppointments(appts);
  }

  collectingApptId = null;
  collectModal.classList.add("hidden");
  render();
});

btnCloseCollectModal.addEventListener("click", () => {
  collectingApptId = null;
  collectModal.classList.add("hidden");
});

// Exportar respaldo JSON unificado (Caja + Turnos)
btnExport.addEventListener("click", () => {
  const backupPayload = {
    app: "Ian Cutis - Nano System",
    exportedAt: new Date().toISOString(),
    caja: getRecords(),
    turnos: getAppointments()
  };
  const data = JSON.stringify(backupPayload, null, 2);
  const blob = new Blob([data], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `respaldo-ian-cutis-${getTodayLocalString()}.json`;
  a.click();
  URL.revokeObjectURL(url);
});

// Importar respaldo JSON (compatible con formato nuevo y el anterior solo de caja)
importFile.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    try {
      const imported = JSON.parse(event.target.result);

      if (Array.isArray(imported)) {
        if (confirm(`Se encontraron ${imported.length} registros de caja. ¿Reemplazar los datos actuales de caja?`)) {
          saveRecords(imported);
          render();
          alert("Respaldo de caja restaurado correctamente.");
        }
      } else if (imported && Array.isArray(imported.caja)) {
        const turnosArr = Array.isArray(imported.turnos) ? imported.turnos : [];
        if (confirm(`Se encontraron ${imported.caja.length} registros de caja y ${turnosArr.length} turnos. ¿Reemplazar los datos actuales?`)) {
          saveRecords(imported.caja);
          saveAppointments(turnosArr);
          render();
          alert("Respaldo completo restaurado correctamente.");
        }
      } else {
        alert("El archivo seleccionado no es válido.");
      }
    } catch {
      alert("Error al leer el archivo de respaldo.");
    }
    importFile.value = "";
  };
  reader.readAsText(file);
});

// --- Instalación PWA (Android/PC y guía para iPhone) ---
let deferredPrompt = null;
const iosModal = document.getElementById("iosModal");
const btnCloseIosModal = document.getElementById("btnCloseIosModal");
const btnOkIosModal = document.getElementById("btnOkIosModal");

const isIos = /iphone|ipad|ipod/i.test(window.navigator.userAgent);
const isInStandaloneMode =
  window.matchMedia("(display-mode: standalone)").matches ||
  window.navigator.standalone === true;

if (isIos && !isInStandaloneMode) {
  btnInstall.textContent = "📲 Instalar en iPhone";
  btnInstall.classList.remove("hidden");
}

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredPrompt = e;
  btnInstall.textContent = "📲 Instalar App";
  btnInstall.classList.remove("hidden");
});

btnInstall.addEventListener("click", async () => {
  if (isIos && !isInStandaloneMode) {
    iosModal.classList.remove("hidden");
    return;
  }

  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  const { outcome } = await deferredPrompt.userChoice;
  if (outcome === "accepted") {
    btnInstall.classList.add("hidden");
  }
  deferredPrompt = null;
});

if (btnCloseIosModal) {
  btnCloseIosModal.addEventListener("click", () => iosModal.classList.add("hidden"));
}
if (btnOkIosModal) {
  btnOkIosModal.addEventListener("click", () => iosModal.classList.add("hidden"));
}

window.addEventListener("appinstalled", () => {
  btnInstall.classList.add("hidden");
  deferredPrompt = null;
});

// Service Worker Offline
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((err) => {
      console.log("Error registrando Service Worker:", err);
    });
  });
}

// Iniciar en la fecha de hoy
datePicker.value = getTodayLocalString();
render();