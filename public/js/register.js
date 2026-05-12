let isRegistering = false;

async function register() {
    if (isRegistering) return;
    isRegistering = true;

    const nama = document.getElementById("nama")?.value.trim();
    const email = document.getElementById("email")?.value.trim();
    const password = document.getElementById("password")?.value;
    const role = document.getElementById("role")?.value;

    if (!nama || !email || !password || !role) {
        alert("Semua field wajib diisi!");
        isRegistering = false;
        return;
    }

    try {
        await fetchJson("/auth/register", {
            method: "POST",
            headers: authHeaders(),
            body: JSON.stringify({ nama, email, password, role })
        });

        alert("Berhasil daftar! Silakan login.");
        window.location.href = "index.html";
    } catch (err) {
        console.error(err);
        alert(err.message || "Gagal daftar");
    } finally {
        isRegistering = false;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    ["nama", "email", "password", "role"].forEach((id) => {
        const input = document.getElementById(id);
        if (!input) return;

        input.addEventListener("keydown", (event) => {
            if (event.key === "Enter") register();
        });
    });
});
