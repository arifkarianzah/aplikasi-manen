let data = JSON.parse(localStorage.getItem("panen")) || [];
let chart = null;
let chartSimpanan = null;

document.addEventListener("DOMContentLoaded", () => {
    if (!requireLogin()) return;

    const tanggal = document.getElementById("tanggal");
    const tanggalSimpanan = document.getElementById("tanggalSimpanan");
    const tanggalPinjaman = document.getElementById("tanggalPinjaman");
    const today = new Date().toISOString().split("T")[0];

    if (tanggal && !tanggal.value) tanggal.value = today;
    if (tanggalSimpanan && !tanggalSimpanan.value) tanggalSimpanan.value = today;
    if (tanggalPinjaman && !tanggalPinjaman.value) tanggalPinjaman.value = today;

    setupLogout();
    loadData();
});

function setRows(tbodyId, rows, emptyColspan) {
    const tbody = document.getElementById(tbodyId);
    if (!tbody) return;

    tbody.innerHTML = rows.length
        ? rows.join("")
        : `<tr><td colspan="${emptyColspan}" class="text-center text-muted">Belum ada data</td></tr>`;
}

function saveLocal() {
    localStorage.setItem("panen", JSON.stringify(data));
    loadData();
}

function loadData() {
    renderTable();
    updateStatistik();
    renderChart();
}

function renderTable() {
    const rows = data.map((item, index) => `
        <tr>
            <td>${Number(item.jumlah || 0)}</td>
            <td>${formatRupiah(item.harga)}</td>
            <td>${formatRupiah(item.pendapatan)}</td>
            <td>${formatTanggal(item.tanggal)}</td>
            <td>
                <button onclick="editData(${index})" class="btn btn-warning btn-sm">Edit</button>
                <button onclick="hapusData(${index})" class="btn btn-danger btn-sm">Hapus</button>
            </td>
        </tr>
    `);

    setRows("dataAnggota", rows, 5);
}

async function tambahData() {
    const jumlahEl = document.getElementById("jumlah");
    const tanggalEl = document.getElementById("tanggal");
    const hargaEl = document.getElementById("harga");

    const jumlah = Number(jumlahEl?.value || 0);
    const harga = Number(hargaEl?.value || 0);
    const tanggal = tanggalEl?.value;

    if (jumlah <= 0 || harga < 0 || !tanggal) {
        alert("Jumlah, harga, dan tanggal wajib diisi dengan benar!");
        return;
    }

    const payload = {
        jumlah,
        harga,
        pendapatan: jumlah * harga,
        tanggal
    };

    try {
        await fetchJson("/panen", {
            method: "POST",
            headers: authHeaders(),
            body: JSON.stringify({ jumlah, tanggal })
        });

        data.push(payload);
        saveLocal();
        resetForm();
        alert("Data panen berhasil disimpan");
    } catch (err) {
        console.error(err);
        alert(err.message || "Gagal menyimpan data panen");
    }
}

function resetForm() {
    const jumlah = document.getElementById("jumlah");
    const harga = document.getElementById("harga");
    const tanggal = document.getElementById("tanggal");

    if (jumlah) jumlah.value = "";
    if (harga) harga.value = "";
    if (tanggal) tanggal.value = new Date().toISOString().split("T")[0];
}

function hapusData(index) {
    if (!confirm("Yakin hapus data?")) return;
    data.splice(index, 1);
    saveLocal();
}

function editData(index) {
    const item = data[index];
    if (!item) return;

    document.getElementById("jumlah").value = item.jumlah || "";
    document.getElementById("tanggal").value = item.tanggal || "";
    document.getElementById("harga").value = item.harga || "";

    data.splice(index, 1);
    saveLocal();
}

function formatTanggal(tgl) {
    if (!tgl) return "-";
    const date = new Date(tgl);
    if (Number.isNaN(date.getTime())) return tgl;
    return date.toLocaleDateString("id-ID");
}

function updateStatistik() {
    const today = new Date().toISOString().split("T")[0];
    const now = new Date();
    let totalHari = 0;
    let totalBulan = 0;
    let totalSemua = 0;
    let pendapatanHari = 0;

    data.forEach((d) => {
        const jumlah = Number(d.jumlah || 0);
        const pendapatan = Number(d.pendapatan || 0);
        const tanggal = new Date(d.tanggal);

        totalSemua += jumlah;

        if (d.tanggal === today) {
            totalHari += jumlah;
            pendapatanHari += pendapatan;
        }

        if (
            !Number.isNaN(tanggal.getTime()) &&
            tanggal.getMonth() === now.getMonth() &&
            tanggal.getFullYear() === now.getFullYear()
        ) {
            totalBulan += jumlah;
        }
    });

    document.getElementById("hariIni").innerText = totalHari;
    document.getElementById("bulanIni").innerText = totalBulan;
    document.getElementById("totalSemua").innerText = totalSemua;
    document.getElementById("pendapatanHari").innerText = formatRupiah(pendapatanHari);
}

function renderChart() {
    const canvas = document.getElementById("chart");
    if (!canvas || typeof Chart === "undefined") return;

    if (chart) chart.destroy();

    chart = new Chart(canvas, {
        type: "line",
        data: {
            labels: data.map((d) => d.tanggal),
            datasets: [{
                label: "Panen",
                data: data.map((d) => Number(d.jumlah || 0)),
                borderColor: "#22c55e",
                backgroundColor: "rgba(34,197,94,0.2)",
                fill: true,
                tension: 0.35
            }]
        }
    });
}

function setupLogout() {
    const btn = document.getElementById("btnLogout");
    if (!btn) return;
    btn.addEventListener("click", (e) => {
        e.preventDefault();
        logout();
    });
}

function setActiveMenu(id) {
    document.querySelectorAll(".sidebar a[data-section]").forEach((link) => {
        link.classList.toggle("active", link.dataset.section === id);
    });
}

function showSection(id) {
    ["berandaSection", "simpananSection", "pinjamanSection", "transaksiSection", "shuSection"].forEach((sec) => {
        const el = document.getElementById(sec);
        if (el) el.style.display = sec === id ? "block" : "none";
    });

    setActiveMenu(id);
}

function showBeranda() {
    showSection("berandaSection");
}

function showSimpanan() {
    showSection("simpananSection");
    loadSimpanan();
}

function showPinjaman() {
    showSection("pinjamanSection");
    loadPinjaman();
}

function showTransaksi() {
    showSection("transaksiSection");
    loadTransaksi();
}

function showSHU() {
    showSection("shuSection");
    loadSHU();
}

async function loadSimpanan() {
    try {
        const rows = toArray(await fetchJson("/simpanan", {
            headers: authHeaders(false)
        }));

        let total = 0;
        let wajib = 0;
        let sukarela = 0;
        const labels = [];
        const values = [];

        const tableRows = rows.map((d) => {
            const jumlah = Number(d.jumlah || 0);
            total += jumlah;
            if (d.jenis === "Simpanan Wajib") wajib += jumlah;
            if (d.jenis === "Simpanan Sukarela") sukarela += jumlah;
            labels.push(d.tanggal);
            values.push(jumlah);

            return `
                <tr>
                    <td>${formatTanggal(d.tanggal)}</td>
                    <td>${d.jenis || "-"}</td>
                    <td class="text-success">${formatRupiah(jumlah)}</td>
                </tr>
            `;
        });

        document.getElementById("totalSimpanan").innerText = formatRupiah(total);
        document.getElementById("simpananWajib").innerText = formatRupiah(wajib);
        document.getElementById("simpananSukarela").innerText = formatRupiah(sukarela);
        setRows("tableSimpanan", tableRows, 3);
        renderChartSimpanan(labels, values);
    } catch (err) {
        console.error(err);
        setRows("tableSimpanan", [`<tr><td colspan="3" class="text-danger">${err.message}</td></tr>`], 3);
    }
}

async function tambahSimpanan() {
    const jenis = document.getElementById("jenis")?.value;
    const jumlah = Number(document.getElementById("jumlahSimpanan")?.value || 0);
    const tanggal = document.getElementById("tanggalSimpanan")?.value;

    if (!jenis || jumlah <= 0 || !tanggal) {
        alert("Jenis, jumlah, dan tanggal simpanan wajib diisi!");
        return;
    }

    try {
        await fetchJson("/simpanan", {
            method: "POST",
            headers: authHeaders(),
            body: JSON.stringify({ jenis, jumlah, tanggal })
        });

        document.getElementById("jumlahSimpanan").value = "";
        alert("Simpanan berhasil ditambah");
        loadSimpanan();
    } catch (err) {
        console.error(err);
        alert(err.message || "Gagal tambah simpanan");
    }
}

function renderChartSimpanan(labels, values) {
    const ctx = document.getElementById("chartSimpanan");
    if (!ctx || typeof Chart === "undefined") return;

    if (chartSimpanan) chartSimpanan.destroy();

    chartSimpanan = new Chart(ctx, {
        type: "bar",
        data: {
            labels,
            datasets: [{
                label: "Simpanan",
                data: values,
                backgroundColor: "#22c55e"
            }]
        }
    });
}

async function loadPinjaman() {
    try {
        const rows = toArray(await fetchJson("/pinjaman", {
            headers: authHeaders(false)
        }));

        setRows("tablePinjaman", rows.map((d) => `
            <tr>
                <td>${formatTanggal(d.tanggal)}</td>
                <td>${formatRupiah(d.jumlah)}</td>
                <td>${formatRupiah(d.sisa)}</td>
            </tr>
        `), 3);
    } catch (err) {
        console.error(err);
        setRows("tablePinjaman", [`<tr><td colspan="3" class="text-danger">${err.message}</td></tr>`], 3);
    }
}

async function tambahPinjaman() {
    const jumlah = Number(document.getElementById("jumlahPinjaman")?.value || 0);
    const tanggal = document.getElementById("tanggalPinjaman")?.value;

    if (jumlah <= 0 || !tanggal) {
        alert("Jumlah dan tanggal pinjaman wajib diisi!");
        return;
    }

    try {
        await fetchJson("/pinjaman", {
            method: "POST",
            headers: authHeaders(),
            body: JSON.stringify({ jumlah, tanggal })
        });

        document.getElementById("jumlahPinjaman").value = "";
        alert("Pinjaman berhasil diajukan");
        loadPinjaman();
    } catch (err) {
        console.error(err);
        alert(err.message || "Gagal ajukan pinjaman");
    }
}

async function loadTransaksi() {
    try {
        const rows = toArray(await fetchJson("/transaksi", {
            headers: authHeaders(false)
        }));

        setRows("tableTransaksi", rows.map((d) => `
            <tr>
                <td>${formatTanggal(d.tanggal)}</td>
                <td>${d.tipe || "-"}</td>
                <td>${d.keterangan || "-"}</td>
                <td>${formatRupiah(d.jumlah)}</td>
            </tr>
        `), 4);
    } catch (err) {
        console.error(err);
        setRows("tableTransaksi", [`<tr><td colspan="4" class="text-danger">${err.message}</td></tr>`], 4);
    }
}

async function loadSHU() {
    try {
        const data = await fetchJson("/shu", {
            headers: authHeaders(false)
        });

        document.getElementById("shuTotalUser").innerText = formatRupiah(data.totalUser);
        document.getElementById("shuTotalSemua").innerText = formatRupiah(data.totalSemua);
        document.getElementById("shuUser").innerText = formatRupiah(data.shuUser);
    } catch (err) {
        console.error(err);
        document.getElementById("shuUser").innerText = err.message;
    }
}

function exportPDF() {
    window.print();
}
