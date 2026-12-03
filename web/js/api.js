/**
 * API client helpers for SPK Skrining Risiko Jatuh Lansia DM.
 * Works both when served by FastAPI directly and cross-origin if needed.
 */
(function (global) {
  // Ganti URL di bawah ini dengan URL Web Service Render Anda setelah deploy
  const RENDER_API_URL = "https://spk-risiko-jatuh-api.onrender.com";

  const isLocalHost =
    window.location.hostname === "127.0.0.1" ||
    window.location.hostname === "localhost";

  const API_BASE =
    global.SPK_API_BASE ||
    (window.location.protocol === "file:"
      ? "http://127.0.0.1:8000"
      : isLocalHost
        ? ""
        : RENDER_API_URL);

  async function requestJson(path, options = {}) {
    const response = await fetch(`${API_BASE}${path}`, {
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      ...options,
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const err = new Error(
        data.message || data.detail || `Permintaan gagal (HTTP ${response.status})`
      );
      err.status = response.status;
      err.payload = data;
      throw err;
    }
    return data;
  }

  global.SpkApi = {
    getModelConfig() {
      return requestJson("/api/model");
    },
    screenElderly(payload) {
      return requestJson("/api/screen", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },
    getElderly(category = "all") {
      const q = encodeURIComponent(category);
      return requestJson(`/api/elderly?category=${q}`);
    },
    downloadCsv(filename, headers, rows) {
      const escapeCell = (val) => {
        const s = String(val ?? "");
        return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
      };
      const lines = [
        headers.map(escapeCell).join(","),
        ...rows.map((r) => r.map(escapeCell).join(",")),
      ];
      const blob = new Blob([lines.join("\n")], {
        type: "text/csv;charset=utf-8;",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    },
  };
})(window);
