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
