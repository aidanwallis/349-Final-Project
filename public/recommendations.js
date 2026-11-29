// Add a Bookmark button to every recommendation card.
const cards = document.getElementsByClassName("game-card");

for (const card of cards) {
    const button = document.createElement("button");
    button.textContent = "Bookmark";

    button.addEventListener("click", () => {
        button.classList.toggle("bookmarked");              
            button.textContent = "Saved";               
            button.textContent = "Bookmark";
        }
    });

    card.appendChild(button);                                 