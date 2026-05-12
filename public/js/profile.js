let profileToken = null;

document.addEventListener("DOMContentLoaded", () => {
    if (!requireLogin()) return;

    profileToken = getToken();

    const inputFoto = document.getElementById("foto");
    const btnUpdate = document.getElementById("btnUpdate");

    if (inputFoto) {
        inputFoto.addEventListener("change", previewFoto);
    }

    if (btnUpdate) {
        btnUpdate.addEventListener("click", updateProfile);
    }

    loadProfile();
});

function showMessage(text, type = "success") {
    const msg = document.getElementById("msg");
    if (!msg) return;

    msg.innerText = text;
    msg.style.color = type === "success" ? "#16a34a" : "#dc2626";
}

async function loadProfile() {
    try {
        const result = await fetchJson("/auth/profile", {
            headers: authHeaders(false)
        });

        const user = result.data;
        if (!user) {
            showMessage("Profil tidak ditemukan", "error");
            return;
        }

        document.getElementById("nama").value = user.nama || "";
        document.getElementById("email").value = user.email || "";

        const roleUser = document.getElementById("roleUser");
        if (roleUser) roleUser.innerText = user.role || "User";

        const preview = document.getElementById("preview");
        if (preview && user.foto) preview.src = uploadUrl(user.foto);

        localStorage.setItem("user", JSON.stringify(user));
    } catch (err) {
        console.error(err);
        showMessage(err.message || "Gagal ambil profil", "error");
    }
}

async function updateProfile() {
    const nama = document.getElementById("nama")?.value.trim();
    const email = document.getElementById("email")?.value.trim();
    const foto = document.getElementById("foto")?.files[0];

    if (!nama || !email) {
        showMessage("Nama dan email wajib diisi!", "error");
        return;
    }

    const formData = new FormData();
    formData.append("nama", nama);
    formData.append("email", email);
    if (foto) formData.append("foto", foto);

    try {
        const res = await fetch(apiUrl("/auth/profile"), {
            method: "PUT",
            headers: authHeaders(false),
            body: formData
        });

        const data = await parseJsonResponse(res);

        if (!res.ok) {
            showMessage(data.message || "Gagal update profil", "error");
            return;
        }

        showMessage("Profil berhasil diupdate");
        await loadProfile();
    } catch (err) {
        console.error(err);
        showMessage(err.message || "Server error", "error");
    }
}

function previewFoto(event) {
    const file = event.target.files[0];
    const preview = document.getElementById("preview");

    if (file && preview) {
        preview.src = URL.createObjectURL(file);
    }
}
