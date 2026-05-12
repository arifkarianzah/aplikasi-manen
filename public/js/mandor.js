let chart = null;
let panenCache = [];

document.addEventListener("DOMContentLoaded", () => {
    if (!requireLogin()) return;

    const search = document.getElementById("searchEmail");
    const tanggal = document.getElementById("filterTanggal");
    const logoutBtn = document.getElementById("btnLogout");

    if (search) search.addEventListener("input", renderDashboard);
    if (tanggal) tanggal.addEventListener("change", renderDashboard);
    if (logoutBtn) {
        logoutBtn.addEventListener("click", (event) => {
            event.preventDefault();
            logout();
        });
    }

    loadData();
});

async function loadData() {
    try {
        panenCache = toArray(await fetchJson("/panen/panen-nama", {
            headers: authHeaders(false)
        }));

        renderDashboard();
    } catch (err) {
        console.error(err);
        setRows("dataMandor", [`<tr><td colspan="3" class="text-danger">${err.message}</td></tr>`], 3);
    }
}

function renderDashboard() {
    const search = (document.getElementById("searchEmail")?.value || "").toLowerCase();
    const filterTanggal = document.getElementById("filterTanggal")?.value || "";

    const filtered = panenCache.filter((d) => {
        const nama = String(d.nama || d.email || "").toLowerCase();
        const tanggal = normalizeDate(d.tanggal);
        return nama.includes(search) && (!filterTanggal || tanggal === filterTanggal);
    });

    const today = new Date();
    const todayKey = today.toISOString().split("T")[0];
    const weekAgo = new Date(today);
    weekAgo.setDate(today.getDate() - 7);

    let totalHari = 0;
    let totalBulan = 0;
    let totalMinggu = 0;

    filtered.forEach((d) => {
        const jumlah = Number(d.jumlah || 0);
        const tanggalKey = normalizeDate(d.tanggal);
        const date = new Date(d.tanggal);

        if (tanggalKey === todayKey) totalHari += jumlah;
        if (
            !Number.isNaN(date.getTime()) &&
            date.getMonth() === today.getMonth() &&
            date.getFullYear() === today.getFullYear()
        ) {
            totalBulan += jumlah;
        }
        if (!Number.isNaN(date.getTime()) && date >= weekAgo) totalMinggu += jumlah;
    });

    document.getElementById("totalHariIni").innerText = totalHari;
    document.getElementById("totalBulan").innerText = totalBulan;
    document.getElementById("totalMingguan").innerText = totalMinggu;
    document.getElementById("totalAnggota").innerText = new Set(filtered.map((d) => d.nama || d.email).filter(Boolean)).size;

    setRows("dataMandor", filtered.map((d) => `
        <tr>
            <td class="d-flex align-items-center gap-2">
                <img src="${d.foto ? uploadUrl(d.foto) : "https://via.placeholder.com/40"}" class="avatar" alt="">
                ${d.nama || d.email || "-"}
            </td>
            <td>${Number(d.jumlah || 0)}</td>
            <td>${formatTanggal(d.tanggal)}</td>
        </tr>
    `), 3);

    loadChart(filtered);
}

function loadChart(data) {
    const ctx = document.getElementById("chartPanen");
    if (!ctx || typeof Chart === "undefined") return;

    if (chart) chart.destroy();

    chart = new Chart(ctx, {
        type: "line",
        data: {
            labels: data.map((d) => formatTanggal(d.tanggal)),
            datasets: [{
                label: "Panen",
                data: data.map((d) => Number(d.jumlah || 0)),
                borderColor: "#2563eb",
                backgroundColor: "rgba(37,99,235,0.16)",
                fill: true,
                tension: 0.35
            }]
        }
    });
}

async function showAnggota() {
    document.getElementById("dashboardSection").style.display = "none";
    document.getElementById("anggotaSection").style.display = "block";

    try {
        const data = toArray(await fetchJson("/users", {
            headers: authHeaders(false)
        }));

        setRows("dataAnggota", data.map((d) => `
            <tr>
                <td><img src="${d.foto ? uploadUrl(d.foto) : "https://via.placeholder.com/40"}" class="avatar" alt=""></td>
                <td>${d.nama || "-"}</td>
                <td>${d.email || "-"}</td>
            </tr>
        `), 3);
    } catch (err) {
        console.error(err);
        setRows("dataAnggota", [`<tr><td colspan="3" class="text-danger">${err.message}</td></tr>`], 3);
    }
}

function showDashboard() {
    document.getElementById("dashboardSection").style.display = "block";
    document.getElementById("anggotaSection").style.display = "none";
    renderDashboard();
}

function showPanen() {
    showDashboard();
}

function exportCSV() {
    const rows = [["Nama", "Jumlah", "Tanggal"]];

    document.querySelectorAll("#dataMandor tr").forEach((tr) => {
        const cols = [...tr.querySelectorAll("td")].map((td) => `"${td.innerText.replace(/"/g, '""')}"`);
        if (cols.length) rows.push(cols);
    });

    const csv = rows.map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");

    a.href = url;
    a.download = "data_panen.csv";
    a.click();
    URL.revokeObjectURL(url);
}

function setRows(id, rows, colspan) {
    const tbody = document.getElementById(id);
    if (!tbody) return;

    tbody.innerHTML = rows.length
        ? rows.join("")
        : `<tr><td colspan="${colspan}" class="text-center text-muted">Belum ada data</td></tr>`;
}

function normalizeDate(value) {
    if (!value) return "";
    return String(value).slice(0, 10);
}

function formatTanggal(value) {
    if (!value) return "-";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString("id-ID");
}
