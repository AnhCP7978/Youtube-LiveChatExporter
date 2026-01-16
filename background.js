function downloadCSV(data) {
    // 1. Create CSV Header
    let csvContent = "Timestamp,Author,Message\n";

    // 2. Format each row
    data.forEach(row => {
        const formattedRow = row.map(item => `"${String(item).replace(/"/g, '""')}"`);
        csvContent += formattedRow.join(",") + "\n";
    });

    // 3. Convert string to Base64 (Service Worker friendly)
    // We use encodeURIComponent to handle special characters/emojis safely
    const base64Content = btoa(unescape(encodeURIComponent(csvContent)));
    const dataUri = 'data:text/csv;base64,' + base64Content;

    // 4. Trigger the Download
    chrome.downloads.download({
        url: dataUri,
        filename: `chat-export-${Date.now()}.csv`,
        saveAs: true
    });
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === "EXPORT_CMD") {
        console.log("[LCE Background]: Export signal received. Requesting data...");

        // 1. Find the active YouTube tab
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0]) {
                // 2. Ask the content script for data
                chrome.tabs.sendMessage(tabs[0].id, { action: "SEND_DATA_TO_BACKGROUND" }, (response) => {
                    console.log("[LCE Background]: Content responded! Total: ", response.data.length);
                    downloadCSV(response.data);
                });
            }
        });
    }
    else if (message.action === "CLEAR_CMD") {
        console.log("[LCE Background]: Clear signal received. Delete current chat history...");

        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0])
                chrome.tabs.sendMessage(tabs[0].id, { action: "CLEAR_CHAT_DATA" });
        });
    }
    else if (message.action === "FETCH_CMD") {
        console.log("[LCE Background]: Fetch signal received. Fetching all available chats...");

        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0])
                chrome.tabs.sendMessage(tabs[0].id, { action: "FETCH_CHAT_DATA" });
        });
    }
});