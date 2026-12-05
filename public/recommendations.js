// Add a Bookmark button to every recommendation card.
const cards = document.getElementsByClassName("game-card");

for (const card of cards) {
    const button = document.createElement("button");
    button.textContent = "Bookmark";

    // Clicking turns the bookmark on or off.
    button.addEventListener("click", () => {
        button.classList.toggle("bookmarked");
        if (button.classList.contains("bookmarked")) {
            button.textContent = "Saved";
        } else {
            button.textContent = "Bookmark";
        }
    });

    card.appendChild(button);
}

// AI Recommender Chatbox
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const chatMessages = document.getElementById("chatMessages");
const chatSend = document.getElementById("chatSend");
const chatStatus = document.getElementById("chatStatus");
const conversation = [];

function addChatMessage(role, text) {
    const message = document.createElement("p");
    message.className = `chat-message ${role}-message`;
    message.textContent = text;
    chatMessages.appendChild(message);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

chatForm.addEventListener("submit", async event => {
    event.preventDefault();
    const message = chatInput.value.trim();
    if (!message || chatSend.disabled) {
        return;
    }

    conversation.push({ role: "user", content: message });
    addChatMessage("user", message);
    chatInput.value = "";
    chatSend.disabled = true;
    chatStatus.textContent = "Thinking...";

    try {
        const response = await fetch("/api/openai/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ messages: conversation.slice(-12) })
        });
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.error || "The AI recommender could not respond.");
        }
        if (typeof data.reply !== "string" || !data.reply.trim()) {
            throw new Error("The AI recommender returned an empty response.");
        }

        conversation.push({ role: "assistant", content: data.reply });
        addChatMessage("assistant", data.reply);
        chatStatus.textContent = "";
    } catch (error) {
        chatStatus.textContent = error.message;
    } finally {
        chatSend.disabled = false;
        chatInput.focus();
    }
});
