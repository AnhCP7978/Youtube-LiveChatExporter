document.addEventListener('DOMContentLoaded', () => {
    const exportBtn = document.getElementById('exportBtn');
    const clearBtn = document.getElementById('clearBtn');

    exportBtn.addEventListener('click', () => {
        // Just a simple ping to the background
        chrome.runtime.sendMessage({ action: "EXPORT_CMD" });
    });

    clearBtn.addEventListener('click', () => {
        chrome.runtime.sendMessage({ action: "CLEAR_CMD" });
    });

    document.getElementById("fetchBtn").addEventListener("click", () => {
        chrome.runtime.sendMessage({ action: "FETCH_CMD" });
    });
});