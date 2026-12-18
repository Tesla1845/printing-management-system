const STORAGE_KEY = "ethioprint_offline_data_v1";

const DEFAULT_DATA = {
  jobs: [
    { id: 101, customer: "Abebe Kebede", phone: "+251 911 234 567", type: "Business Card", qty: 500, total: 2000, payment: "Telebirr", status: "Completed" },
    { id: 102, customer: "Selamawit Tadesse", phone: "+251 912 876 543", type: "Flyer A4", qty: 200, total: 2400, payment: "CBE Birr", status: "Printing" },
    { id: 103, customer: "Wollo Tech Solutions", phone: "+251 913 445 566", type: "Banner", qty: 6, total: 2700, payment: "Bank Transfer", status: "Completed" },
    { id: 104, customer: "Dawit Mekonnen", phone: "+251 914 998 877", type: "Booklet", qty: 25, total: 2375, payment: "Cash", status: "Pending" }
  ],
  customers: [
    { id: 1, name: "Abebe Kebede", phone: "+251 911 234 567", city: "Kombolcha" },
    { id: 2, name: "Selamawit Tadesse", phone: "+251 912 876 543", city: "Dessie" },
    { id: 3, name: "Wollo Tech Solutions", phone: "+251 913 445 566", city: "Kombolcha" },
    { id: 4, name: "Dawit Mekonnen", phone: "+251 914 998 877", city: "Addis Ababa" }
  ],
  inventory: [
    { id: 1, item: "A4 Glossy Paper (130gsm)", qty: 40, unit: "Reams" },
    { id: 2, item: "PVC Banner Roll (3.2m)", qty: 3, unit: "Rolls" },
    { id: 3, item: "Black Ink Bottle (1L)", qty: 2, unit: "Bottles" },
    { id: 4, item: "Business Card Board", qty: 18, unit: "Packs" }
  ]
};

const UNIT_PRICES = {
  "Business Card": 4,
  "Flyer A4": 12,
  "Banner": 450,
  "T-Shirt": 280,
  "Booklet": 95
};

const I18N = {
  en: {
    subtitle: "Print Shop Management",
    nav_dashboard: "Dashboard",
    nav_jobs: "Print Jobs",
    nav_customers: "Customers",
    nav_inventory: "Inventory",
    nav_calculator: "Price Calculator",
    nav_reports: "Reports",
    new_job: "New Job",
    kpi_revenue: "Total Revenue",
    kpi_jobs: "Total Jobs",
    kpi_pending: "Pending / Printing",
    kpi_lowstock: "Low Stock Alerts",
    chart_title: "Revenue by Print Type (ETB)",
    recent_jobs: "Recent Print Jobs",
    offline_mode: "100% Offline Ready",
    convert_job: "Convert to Print Job"
  },
  am: {
    subtitle: "የህትመት አስተዳደር ስርዓት",
    nav_dashboard: "ዳሽቦርድ",
    nav_jobs: "የህትመት ስራዎች",
    nav_customers: "ደንበኞች",
    nav_inventory: "እቃዎች / ክምችት",
    nav_calculator: "ዋጋ ማስያ",
    nav_reports: "ሪፖርቶች",
    new_job: "አዲስ ስራ",
    kpi_revenue: "ጠቅላላ ገቢ",
    kpi_jobs: "ጠቅላላ ስራዎች",
    kpi_pending: "በሂደት ላይ ያሉ",
    kpi_lowstock: "ያነሱ እቃዎች",
    chart_title: "ገቢ በህትመት አይነት (ብር)",
    recent_jobs: "የቅርብ ጊዜ ስራዎች",
    offline_mode: "ያለ ኢንተርኔት ይሰራል",
    convert_job: "ወደ ስራ ቀይር"
  }
};

let currentLang = "en";
let state = loadData();

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : JSON.parse(JSON.stringify(DEFAULT_DATA));
  } catch {
    return JSON.parse(JSON.stringify(DEFAULT_DATA));
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function fmtETB(num) {
  return Number(num || 0).toLocaleString("en-US") + " ETB";
}

function renderAll() {
  renderDashboard();
  renderJobs();
  renderCustomers();
  renderInventory();
  renderReports();
  drawChart();
}

function renderDashboard() {
  const totalRev = state.jobs.reduce((sum, j) => sum + Number(j.total), 0);
  const pending = state.jobs.filter(j => j.status !== "Completed").length;
  const lowStock = state.inventory.filter(i => i.qty <= 5).length;

  document.getElementById("kpiRevenue").textContent = fmtETB(totalRev);
  document.getElementById("kpiTotalJobs").textContent = state.jobs.length;
  document.getElementById("kpiPendingJobs").textContent = pending;
  document.getElementById("kpiLowStock").textContent = lowStock;

  const recent = state.jobs.slice(-5).reverse();
  document.getElementById("recentJobsTable").innerHTML = recent.map(j => `
    <tr>
      <td><strong>${j.customer}</strong></td>
      <td>${j.type}</td>
      <td>${fmtETB(j.total)}</td>
      <td><span class="badge badge-${j.status}">${j.status}</span></td>
    </tr>
  `).join("");
}

function renderJobs() {
  const search = document.getElementById("jobSearch").value.toLowerCase();
  const statusFilter = document.getElementById("jobStatusFilter").value;

  const filtered = state.jobs.filter(j => {
    const matchText = j.customer.toLowerCase().includes(search) || j.type.toLowerCase().includes(search) || String(j.id).includes(search);
    const matchStatus = statusFilter === "All" || j.status === statusFilter;
    return matchText && matchStatus;
  });

  document.getElementById("jobsTableBody").innerHTML = filtered.map(j => `
    <tr>
      <td>#${j.id}</td>
      <td><strong>${j.customer}</strong></td>
      <td>${j.phone}</td>
      <td>${j.type}</td>
      <td>${j.qty}</td>
      <td>${fmtETB(j.total)}</td>
      <td>${j.payment}</td>
      <td><span class="badge badge-${j.status}">${j.status}</span></td>
      <td>
        <button class="btn btn-sm" onclick="cycleJobStatus(${j.id})">Status</button>
        <button class="btn btn-sm btn-primary" onclick="openReceipt(${j.id})">Receipt</button>
        <button class="btn btn-sm btn-danger" onclick="deleteJob(${j.id})">Del</button>
      </td>
    </tr>
  `).join("");
}

function renderCustomers() {
  document.getElementById("customersTableBody").innerHTML = state.customers.map((c, idx) => `
    <tr>
      <td>${idx + 1}</td>
      <td><strong>${c.name}</strong></td>
      <td>${c.phone}</td>
      <td>${c.city}</td>
      <td><button class="btn btn-sm btn-danger" onclick="deleteCustomer(${c.id})">Del</button></td>
    </tr>
  `).join("");
}

function renderInventory() {
  document.getElementById("inventoryTableBody").innerHTML = state.inventory.map(item => {
    const isLow = item.qty <= 5;
    return `
      <tr>
        <td><strong>${item.item}</strong></td>
        <td>${item.qty}</td>
        <td>${item.unit}</td>
        <td><span class="badge ${isLow ? "badge-Low" : "badge-OK"}">${isLow ? "Low Stock" : "In Stock"}</span></td>
        <td>
          <button class="btn btn-sm btn-primary" onclick="restockItem(${item.id})">+10 Restock</button>
          <button class="btn btn-sm btn-danger" onclick="deleteItem(${item.id})">Del</button>
        </td>
      </tr>
    `;
  }).join("");
}

function renderReports() {
  const completed = state.jobs.filter(j => j.status === "Completed").reduce((s, j) => s + Number(j.total), 0);
  const pending = state.jobs.filter(j => j.status !== "Completed").reduce((s, j) => s + Number(j.total), 0);
  document.getElementById("repCompletedRev").textContent = fmtETB(completed);
  document.getElementById("repPendingRev").textContent = fmtETB(pending);
  document.getElementById("repCustomers").textContent = state.customers.length;
}

/* Native Offline HTML5 Canvas Bar Chart */
function drawChart() {
  const canvas = document.getElementById("revenueChart");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const totals = {};
  state.jobs.forEach(j => {
    totals[j.type] = (totals[j.type] || 0) + Number(j.total);
  });

  const labels = Object.keys(totals);
  const values = Object.values(totals);
  const maxVal = Math.max(...values, 100);

  const padLeft = 40;
  const padBottom = 38;
  const padTop = 20;
  const chartW = w - padLeft - 20;
  const chartH = h - padBottom - padTop;

  // Axes
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padLeft, padTop);
  ctx.lineTo(padLeft, h - padBottom);
  ctx.lineTo(w - 15, h - padBottom);
  ctx.stroke();

  if (labels.length === 0) return;

  const barGap = 20;
  const barW = Math.min(64, (chartW - barGap * (labels.length + 1)) / labels.length);

  labels.forEach((label, i) => {
    const val = values[i];
    const barH = (val / maxVal) * (chartH - 10);
    const x = padLeft + barGap + i * (barW + barGap);
    const y = h - padBottom - barH;

    ctx.fillStyle = "#2563eb";
    ctx.fillRect(x, y, barW, barH);

    // Value label
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 11px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(val.toLocaleString(), x + barW / 2, y - 6);

    // X label
    ctx.fillStyle = "#475569";
    ctx.font = "11px sans-serif";
    ctx.fillText(label.split(" ")[0], x + barW / 2, h - 16);
  });
}

/* Actions */
function cycleJobStatus(id) {
  const order = ["Pending", "Printing", "Completed"];
  const job = state.jobs.find(j => j.id === id);
  if (!job) return;
  job.status = order[(order.indexOf(job.status) + 1) % order.length];
  saveData();
  renderAll();
}

function deleteJob(id) {
  if (!confirm("Delete this print job?")) return;
  state.jobs = state.jobs.filter(j => j.id !== id);
  saveData();
  renderAll();
}

function deleteCustomer(id) {
  state.customers = state.customers.filter(c => c.id !== id);
  saveData();
  renderAll();
}

function restockItem(id) {
  const item = state.inventory.find(i => i.id === id);
  if (item) {
    item.qty += 10;
    saveData();
    renderAll();
  }
}

function deleteItem(id) {
  state.inventory = state.inventory.filter(i => i.id !== id);
  saveData();
  renderAll();
}

function openReceipt(id) {
  const j = state.jobs.find(job => job.id === id);
  if (!j) return;
  document.getElementById("receiptContent").innerHTML = `
    <h4>EthioPrint Pro (የህትመት ደረሰኝ)</h4>
    <p style="text-align:center;color:#64748b;margin-bottom:10px;">Kombolcha, Ethiopia | Tel: +251 911 000 000</p>
    <div class="receipt-line"><span>Job ID:</span><strong>#${j.id}</strong></div>
    <div class="receipt-line"><span>Customer:</span><strong>${j.customer}</strong></div>
    <div class="receipt-line"><span>Phone:</span><strong>${j.phone}</strong></div>
    <div class="receipt-line"><span>Service:</span><strong>${j.type}</strong></div>
    <div class="receipt-line"><span>Quantity:</span><strong>${j.qty}</strong></div>
    <div class="receipt-line"><span>Payment:</span><strong>${j.payment}</strong></div>
    <div class="receipt-line"><span>Status:</span><strong>${j.status}</strong></div>
    <div class="receipt-line" style="font-size:15px;margin-top:8px;"><span>Total:</span><strong>${fmtETB(j.total)}</strong></div>
  `;
  document.getElementById("receiptModal").classList.add("open");
}

function closeModal(id) {
  document.getElementById(id).classList.remove("open");
}

/* Calculator */
function updateCalc() {
  const type = document.getElementById("calcType").value;
  const qty = Number(document.getElementById("calcQty").value) || 0;
  const disc = Number(document.getElementById("calcDiscount").value) || 0;
  const includeVat = document.getElementById("calcVat").checked;

  const base = (UNIT_PRICES[type] || 10) * qty;
  const subtotal = base * (1 - disc / 100);
  const vat = includeVat ? subtotal * 0.15 : 0;
  const total = Math.round(subtotal + vat);

  document.getElementById("calcSubtotal").textContent = fmtETB(Math.round(subtotal));
  document.getElementById("calcVatAmount").textContent = fmtETB(Math.round(vat));
  document.getElementById("calcTotal").textContent = fmtETB(total);
  return { type, qty, total };
}

/* Navigation & Events */
document.querySelectorAll(".nav-item").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach(b => b.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach(p => p.classList.remove("active"));
    btn.classList.add("active");
    const tab = btn.dataset.tab;
    document.getElementById("tab-" + tab).classList.add("active");
    document.getElementById("pageTitle").textContent = btn.innerText.trim();
    document.getElementById("sidebar").classList.remove("open");
    if (tab === "dashboard") drawChart();
  });
});

document.getElementById("menuToggle").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("open");
});

document.getElementById("langToggle").addEventListener("click", () => {
  currentLang = currentLang === "en" ? "am" : "en";
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    if (I18N[currentLang][key]) el.textContent = I18N[currentLang][key];
  });
});

document.getElementById("quickNewJobBtn").addEventListener("click", () => {
  document.getElementById("jobModal").classList.add("open");
});

document.getElementById("jobForm").addEventListener("submit", e => {
  e.preventDefault();
  const nextId = state.jobs.length ? Math.max(...state.jobs.map(j => j.id)) + 1 : 101;
  state.jobs.push({
    id: nextId,
    customer: document.getElementById("jobCustomer").value.trim(),
    phone: document.getElementById("jobPhone").value.trim(),
    type: document.getElementById("jobType").value,
    qty: Number(document.getElementById("jobQty").value),
    total: Number(document.getElementById("jobTotal").value),
    payment: document.getElementById("jobPayment").value,
    status: document.getElementById("jobStatus").value
  });
  saveData();
  renderAll();
  closeModal("jobModal");
  e.target.reset();
});

document.getElementById("addCustomerBtn").addEventListener("click", () => {
  const name = prompt("Customer Name:");
  if (!name) return;
  const phone = prompt("Phone (+251 9XX XXX XXX):", "+251 911 ") || "";
  const city = prompt("City:", "Kombolcha") || "";
  state.customers.push({ id: Date.now(), name, phone, city });
  saveData();
  renderAll();
});

document.getElementById("addInventoryBtn").addEventListener("click", () => {
  const item = prompt("Item Name (e.g. A4 Paper):");
  if (!item) return;
  const qty = Number(prompt("Quantity:", "10")) || 0;
  const unit = prompt("Unit (Reams / Rolls / Packs):", "Reams") || "Units";
  state.inventory.push({ id: Date.now(), item, qty, unit });
  saveData();
  renderAll();
});

["calcType", "calcQty", "calcDiscount", "calcVat"].forEach(id => {
  document.getElementById(id).addEventListener("input", updateCalc);
});

document.getElementById("calcToJobBtn").addEventListener("click", () => {
  const res = updateCalc();
  document.getElementById("jobType").value = res.type;
  document.getElementById("jobQty").value = res.qty;
  document.getElementById("jobTotal").value = res.total;
  document.getElementById("jobModal").classList.add("open");
});

document.getElementById("jobSearch").addEventListener("input", renderJobs);
document.getElementById("jobStatusFilter").addEventListener("change", renderJobs);

document.getElementById("exportCsvBtn").addEventListener("click", () => {
  const header = "ID,Customer,Phone,Type,Qty,Total_ETB,Payment,Status\n";
  const rows = state.jobs.map(j => `${j.id},"${j.customer}","${j.phone}","${j.type}",${j.qty},${j.total},"${j.payment}","${j.status}"`).join("\n");
  const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "ethioprint_jobs.csv";
  link.click();
});

document.getElementById("resetDataBtn").addEventListener("click", () => {
  if (!confirm("Reset all data to default demo data?")) return;
  state = JSON.parse(JSON.stringify(DEFAULT_DATA));
  saveData();
  renderAll();
});

// Initialize
updateCalc();
renderAll();