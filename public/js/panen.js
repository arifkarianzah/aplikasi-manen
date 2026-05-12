async function kirimPanen() {
    const jumlah = document.getElementById('jumlah').value;
    const tanggal = document.getElementById('tanggal').value;

    const token = localStorage.getItem('token');

    if (!token) {
        alert('Harus login dulu!');
        window.location.href = 'index.html';
        return;
    }

    // ✅ validasi input
    if (!jumlah || !tanggal) {
        alert('Jumlah dan tanggal wajib diisi!');
        return;
    }

    try {
        const res = await fetch(apiUrl('/panen'), {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token
            },
            body: JSON.stringify({
                jumlah: Number(jumlah), // ✅ pastikan angka
                tanggal
            })
        });

        console.log("STATUS:", res.status); // 🔥 debug

        const data = await res.json();

        if (!res.ok) {
            alert(data.message || 'Gagal kirim data');
            return;
        }

        alert(data.message || 'Berhasil kirim panen ✅');

        // reset form
        document.getElementById('jumlah').value = '';
        document.getElementById('tanggal').value = '';

        // 🔥 OPTIONAL: reload data / tabel
        if (typeof loadData === "function") {
            loadData();
        }

    } catch (error) {
        console.error("ERROR KIRIM:", error);
        alert('Gagal kirim data ke server ❌');
    }
}
