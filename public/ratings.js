

// Holds the ratings from the server so sorting can reuse them later.
let ratings = [];

// Load every rating from the server.
async function loadRatings() {
    try {
        const response = await fetch('/api/ratings');
        if (!response.ok) {
            throw new Error(`HTTP Error ${response.status}`);
        }
        ratings = await response.json();
        sortSelect.dispatchEvent(new Event("change"));
    } catch (error) {
        console.error('Failed to load ratings:', error);
    }
}

loadRatings();

// TEMP: Local cover images until ratings are linked to image data in the database.
const temporaryGameImages = {
    "Elden Ring": "images/eldenring.jpg",
    "Valorant": "images/valorant.jpg",
    "Rust": "images/rust.jpg",
    "GTA V": "images/gtav.jpg"
};

function displayRatings(list) {
    const container = document.getElementById('ratingsList');
    container.textContent = "";          // remove any old cards first

    for (const rating of list) {
        const card = document.createElement("div");
        card.className = "rating-box game-card";

        const image = document.createElement("img");
        image.src = temporaryGameImages[rating.name] || "images/noimage.png";
        image.alt = temporaryGameImages[rating.name]
            ? `${rating.name} cover art`
            : "No image available";
        card.appendChild(image);

        const info = document.createElement("div");
        info.className = 'game-info';

        const title = document.createElement("h3");
        title.textContent = rating.name;

        const details = document.createElement("div");
        details.className = 'game-details';

        const detailColumn = document.createElement("div");
        detailColumn.className = 'detail-column';
        detailColumn.appendChild(makeDetail("Genre", rating.genre));
        detailColumn.appendChild(makeDetail("Rating", `${rating.rating}/10`));

        let dateText = "Not set";
        if (rating.datePlayed) {
            dateText = new Date(rating.datePlayed).toLocaleDateString('en-US', { timeZone: 'UTC' });
        }
        detailColumn.appendChild(makeDetail("Date Played", dateText));

        info.appendChild(title);
        details.appendChild(detailColumn);
        info.appendChild(details);
        card.appendChild(info);

        const actions = document.createElement("div");
        actions.className = "rating-actions";

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-button";
        deleteButton.addEventListener("click", () => {
            deleteRating(rating._id);
        });
        actions.appendChild(deleteButton);

        const editLink = document.createElement("a");
        editLink.textContent = "Edit";
        editLink.href = `add-rating.html?id=${rating._id}`;
        editLink.className = "edit-button";
        actions.appendChild(editLink);
        card.appendChild(actions);

        container.appendChild(card);
    }
}



// Build one <p><strong>Label:</strong> value</p>
function makeDetail(label, value) {
    const p = document.createElement("p");
    const strong = document.createElement("strong");
    strong.textContent = label + ":";
    p.appendChild(strong);
    p.appendChild(document.createTextNode(" " + value));
    return p;
}


// Delete one rating, then reload the list.
async function deleteRating(id) {
    if (!confirm("Delete this rating?")) {
        return;                      // user clicked Cancel
    }
    try {
        const response = await fetch(`/api/ratings/${id}`, { method: "DELETE" });
        if (!response.ok) {
            throw new Error(`HTTP Error ${response.status}`);
        }
        loadRatings();               // redraw the cards without the deleted one
    } catch (error) {
        console.error('Failed to delete rating:', error);
    }
}


// Re-sort the cards whenever the user picks a sort option.
const sortSelect = document.getElementById("sortSelect");

sortSelect.addEventListener("change", () => {
    const sorted = ratings.slice();      // copy the array so the original stays untouched
    const choice = sortSelect.value;     // "rating", "name", or "date"

    if (choice === "rating") {
        sorted.sort((a, b) => b.rating - a.rating);
    } else if (choice === "name") {
        sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else if (choice === "date") {
        sorted.sort((a, b) => new Date(b.datePlayed) - new Date(a.datePlayed));
    }

    displayRatings(sorted);   // redraw the cards in the new order
});