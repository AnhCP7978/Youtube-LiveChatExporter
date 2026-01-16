console.log("[LiveChatExporter (LCE)]: Initialized!");

var chatLogs = [];

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "SEND_DATA_TO_BACKGROUND") {
        console.log("[LCE]: Prepare to send data...");

        // Send data back up to background.js
        sendResponse({ data: chatLogs });
    }
    else if (request.action === "CLEAR_CHAT_DATA") {
        chatLogs.length = 0;
        console.log("[LCE]: Clear chat history done!");
    }
    else if (request.action === "FETCH_CHAT_DATA") {
        FetchAllMessageNode();
        console.log("[LCE]: Fetch chat history done! Total: ", chatLogs.length);
    }
});

function ExtractMessageNode(node) {
    const timestamp = node.querySelector("#timestamp")?.innerText;
    const author = node.querySelector("#author-name")?.innerText;
    const msg = node.querySelector("#message")?.innerText;

    return [timestamp, author, msg]
}
const SaveMessageNode = (node) => chatLogs.push(ExtractMessageNode(node));

function FetchAllMessageNode(chat_containter) {
    const chatContainer = chat_containter || document.querySelector("yt-live-chat-item-list-renderer");
    chatLogs.length = 0; // CLEAR THE HISTORY ARRAY

    const existingMessageNodes = chatContainer.querySelectorAll("yt-live-chat-text-message-renderer");
    console.log(`[LCE]: Found ${existingMessageNodes.length} existing messages.`);

    try {
        for (const node of existingMessageNodes)
            SaveMessageNode(node);

        console.log(`[LCE]: Successfully initialize chat history with ${existingMessageNodes.length} messages.`)
    }
    catch (error) {
        console.error(`[LCE]: ${error}`);
    };
}

function StartObserving() {
    // Wait until chat container finish loading
    const chatContainer = document.querySelector("yt-live-chat-item-list-renderer");
    if (!chatContainer) {
        console.log("[LCE]: Haven't found chat container yet, retry in 2 seconds");
        setTimeout(StartObserving, 2000);
        return;
    }

    console.log("LCE: Chat container found! Processing history...");

    // 1. Grab all messages that are already there
    FetchAllMessageNode(chatContainer);

    // 2. Start watching for new messages
    const observer = new MutationObserver((mutations) => {
        mutations.forEach(mutation => {
            mutation.addedNodes.forEach(node => {
                if (node.nodeName === 'YT-LIVE-CHAT-TEXT-MESSAGE-RENDERER') {
                    SaveMessageNode(node);
                    console.log(`[LCE]: Add 1 message to chat history. Total: ${chatLogs.length}`);
                }
            });
        });
    });

    observer.observe(chatContainer, { childList: true, subtree: true });
}

StartObserving();