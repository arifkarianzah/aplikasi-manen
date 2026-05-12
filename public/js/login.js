let isLoading = false;

async function login() {
    if (isLoading) return; // 🔥 cegah spam
    isLoading = true;

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    if (!email || !password) {
        alert("Isi semua data!");
        isLoading = false;
        return;
    }

    try {
        const res = await fetch(apiUrl('/auth/login'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await res.json();

        console.log("DATA:", data);

        if (!res.ok) {
            alert(data.message || "Login gagal");
            isLoading = false;
            return;
        }

        if (!data.token) {
            alert("Token tidak ada!");
            isLoading = false;
            return;
        }

        localStorage.setItem("token", data.token);

        const payload = JSON.parse(atob(data.token.split('.')[1]));
        console.log("ROLE:", payload.role);

        // 🔥 redirect
        if (payload.role === 'mandor') {
            window.location.href = 'mandor.html';
        } else if (payload.role === 'anggota') {
            window.location.href = 'anggota.html';
        }

    } catch (err) {
        console.error(err);
        alert("Error koneksi");
    }

    isLoading = false;
}
