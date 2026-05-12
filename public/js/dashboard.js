let adminChart = null;

document.addEventListener("DOMContentLoaded", () => {
    if (!requireLogin()) return;
    loadPanen();
});

async function loadPanen() {
    try {
        const [panenResult, usersResult] = await Promise.allSettled([
            fetchJson("/panen", { headers: authHeaders(false) }),
            fetchJson("/users", { headers: authHeaders(false) })
        ]);

        const data = panenResult.status === "fulfilled" ? toArray(panenResult.value) : [];
        const users = usersResult.status === "fulfilled" ? toArray(usersResult.value) : [];

        const total = data.reduce((sum, item) => sum + Number(item.jumlah || 0), 0);
        const totalPanen = document.getElementById("totalPanen");
        if (totalPanen) totalPanen.innerText = total;

        const totalAnggota = document.getElementById("totalAnggota");
        if (totalAnggota) {
            totalAnggota.innerText = users.length
                ? users.filter((user) => user.role === "anggota").length
                : new Set(data.map((item) => item.email).filter(Boolean)).size;
        }

        const totalMandor = document.getElementById("totalMandor");
        if (totalMandor) {
            totalMandor.innerText = users.filter((user) => user.role === "mandor").length;
        }

        if (panenResult.status === "rejected") throw panenResult.reason;

        setTableRows("dataPanen", data.map((d) => `
            <tr>
                <td>${d.id || "-"}</td>
                <td>${d.email || "-"}</td>
                <td>${Number(d.jumlah || 0)}</td>
                <td>${formatTanggal(d.tanggal)}</td>
            </tr>
        `), 4);

        setTableRows("data", data.map((d) => `
            <tr>
                <td>${d.email || "-"}</td>
                <td>${Number(d.jumlah || 0)}</td>
                <td>${formatTanggal(d.tanggal)}</td>
            </tr>
        `), 3);

        renderAdminChart(data);
    } catch (err) {
        console.error(err);
        setTableRows("dataPanen", [`<tr><td colspan="4" class="text-danger">${err.message}</td></tr>`], 4);
        setTableRows("data", [`<tr><td colspan="3" class="text-danger">${err.message}</td></tr>`], 3);
    }
}

function setTableRows(id, rows, colspan) {
    const tbody = document.getElementById(id);
    if (!tbody) return;

    tbody.innerHTML = rows.length
        ? rows.join("")
        : `<tr><td colspan="${colspan}" class="text-center text-muted">Belum ada data</td></tr>`;
}

function formatTanggal(tgl) {
    if (!tgl) return "-";
    const date = new Date(tgl);
    if (Number.isNaN(date.getTime())) return tgl;
    return date.toLocaleDateString("id-ID");
}

function renderAdminChart(data) {
    const canvas = document.getElementById("chartPanen");
    if (!canvas || typeof Chart === "undefined") return;

    if (adminChart) adminChart.destroy();

    adminChart = new Chart(canvas, {
        type: "bar",
        data: {
            labels: data.map((d) => formatTanggal(d.tanggal)),
            datasets: [{
                label: "Jumlah Panen",
                data: data.map((d) => Number(d.jumlah || 0)),
                backgroundColor: "#16a34a"
            }]
        }
    });
}
