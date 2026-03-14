const API_BASE = "http://localhost:8080";

function setStatus(message, type) {
  const status = document.getElementById("status");
  status.textContent = message || "";
  status.className = "status";
  if (type) {
    status.classList.add(type);
  }
}

async function quickSync() {
  const status = document.getElementById("status");
  const btn = document.getElementById("syncBtn");
  status.textContent = "";
  status.className = "status";

  const userIdInput = /** @type {HTMLInputElement} */ (
    document.getElementById("userId")
  );

  const stored = await chrome.storage.sync.get(["vibeyUserId"]);
  const effectiveUserId = stored.vibeyUserId || userIdInput.value;

  const userIdNum = Number(effectiveUserId || "0");
  if (!userIdNum) {
    setStatus("Not logged in. Please save a User ID first.", "error");
    return;
  }

  const moodText =
    /** @type {HTMLInputElement} */ (
      document.getElementById("moodText")
    ).value || "Quick Sync Mood";
  const auraColor =
    /** @type {HTMLInputElement} */ (
      document.getElementById("auraColor")
    ).value || "#6366f1";
  const isCustom =
    /** @type {HTMLInputElement} */ (
      document.getElementById("isCustom")
    ).checked;

  btn.disabled = true;
  btn.textContent = "Syncing...";

  try {
    const res = await fetch(`${API_BASE}/api/vibe`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        mood_name: moodText,
        aura_color: auraColor,
        is_custom: isCustom,
        user_id: userIdNum,
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || "Failed to sync aura");
    }

    const data = await res.json();
    setStatus(data.message || "Aura Updated!", "success");
  } catch (err) {
    setStatus(
      err && typeof err === "object" && "message" in err
        ? err.message
        : "Beklenmeyen hata",
      "error",
    );
  } finally {
    btn.disabled = false;
    btn.textContent = "Quick Sync";
  }
}

async function saveLogin() {
  const userIdInput = /** @type {HTMLInputElement} */ (
    document.getElementById("userId")
  );
  const raw = userIdInput.value.trim();
  const userIdNum = Number(raw || "0");

  if (!userIdNum) {
    setStatus("Geçerli bir User ID gir.", "error");
    return;
  }

  await chrome.storage.sync.set({ vibeyUserId: String(userIdNum) });
  setStatus(`Logged in as user #${userIdNum}`, "success");
}

document.addEventListener("DOMContentLoaded", async () => {
  const syncBtn = document.getElementById("syncBtn");
  const loginBtn = document.getElementById("loginBtn");
  const userIdInput = /** @type {HTMLInputElement} */ (
    document.getElementById("userId")
  );

  const stored = await chrome.storage.sync.get(["vibeyUserId"]);
  if (stored.vibeyUserId) {
    userIdInput.value = stored.vibeyUserId;
    setStatus(`Logged in as user #${stored.vibeyUserId}`, "success");
  } else {
    setStatus("Not logged in. Set User ID and click Save & Login.", "error");
  }

  if (syncBtn) {
    syncBtn.addEventListener("click", () => {
      void quickSync();
    });
  }
  if (loginBtn) {
    loginBtn.addEventListener("click", () => {
      void saveLogin();
    });
  }
});

