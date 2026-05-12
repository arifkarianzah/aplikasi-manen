let isLoading = false;

function getRoleFromToken(token) {
    try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        return payload.role;
    } catch (err) {
        return null;
    }
}

function redirectByRole(role) {
    const pageByRole = {
        admin: "admin.html",
        mandor: "mandor.html",
        anggota: "anggota.html"
    };

    const target = pageByRole[String(role || "").toLowerCase()];

    if (!target) {
        alert("Role tidak dikenali!");
        return;
    }

    window.location.href = target;
}

async function login() {
    if (isLoading) return;
    isLoading = true;

    const email = document.getElementById("email")?.value.trim();
    const password = document.getElementById("password")?.value;

    if (!email || !password) {
        alert("Email dan password wajib diisi!");
        isLoading = false;
        return;
    }

    try {
        const data = await fetchJson("/auth/login", {
            method: "POST",
            headers: authHeaders(),
            body: JSON.stringify({ email, password })
        });

        if (!data.token) {
            alert("Token login tidak diterima dari server.");
            return;
        }

        localStorage.setItem("token", data.token);
        redirectByRole(getRoleFromToken(data.token));
    } catch (error) {
        console.error(error);
        alert(error.message || "Login gagal");
    } finally {
        isLoading = false;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    ["email", "password"].forEach((id) => {
        const input = document.getElementById(id);
        if (!input) return;

        input.addEventListener("keydown", (event) => {
            if (event.key === "Enter") login();
        });
    });
});
