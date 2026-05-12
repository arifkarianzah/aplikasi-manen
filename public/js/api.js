(function () {
    const apiPort = "3000";
    const currentPort = window.location.port;
    const sameOrigin = `${window.location.protocol}//${window.location.host}`;
    const apiOrigin = currentPort === apiPort
        ? sameOrigin
        : `${window.location.protocol}//${window.location.hostname}:${apiPort}`;

    window.API_BASE_URL = apiOrigin;

    window.apiUrl = function (path) {
        return `${apiOrigin}${path}`;
    };

    window.uploadUrl = function (fileName) {
        if (!fileName) return "https://via.placeholder.com/120";
        return `${apiOrigin}/uploads/${fileName}`;
    };

    window.getToken = function () {
        return localStorage.getItem("token");
    };

    window.authHeaders = function (json = true) {
        const headers = {};
        const token = window.getToken();

        if (json) headers["Content-Type"] = "application/json";
        if (token) headers.Authorization = `Bearer ${token}`;

        return headers;
    };

    window.logout = function () {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "index.html";
    };

    window.requireLogin = function () {
        if (!window.getToken()) {
            alert("Silakan login dulu!");
            window.location.href = "index.html";
            return false;
        }

        return true;
    };

    window.parseJsonResponse = async function (res) {
        const text = await res.text();

        try {
            return text ? JSON.parse(text) : {};
        } catch (err) {
            return { message: text || "Respon server tidak valid" };
        }
    };

    window.fetchJson = async function (path, options = {}) {
        const res = await fetch(apiUrl(path), options);
        const data = await parseJsonResponse(res);

        if (res.status === 401 || res.status === 403) {
            throw new Error(data.message || "Sesi tidak valid, silakan login ulang");
        }

        if (!res.ok) {
            throw new Error(data.message || "Request gagal");
        }

        return data;
    };

    window.toArray = function (value) {
        return Array.isArray(value) ? value : [];
    };

    window.formatRupiah = function (value) {
        return `Rp ${Number(value || 0).toLocaleString("id-ID")}`;
    };
})();
