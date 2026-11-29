

// Find the form and the message area.
const form = document.getElementById("ratingForm");
const message = document.getElementById("message");

// If the URL has ?id=..., we're editing instead of adding.
const params = new URLSearchParams(window.location.search);
const editId = params.get("id");

if (editId) {
    loadRatingToEdit(editId);
}

async function loadRatingToEdit(id) {
    try {
        const response = await fetch(`/api/ratings/${id}`);
        if (!response.ok) {
            throw new Error(`HTTP Error ${response.status}`);
        }
        const rating = await response.json();
        document.getElementById("name").value = rating.name;
        document.getElementById("rating").value = rating.rating;
        document.getElementById("genre").value = rating.genre;
        if (rating.datePlayed) {
            document.getElementById("datePlayed").value = rating.datePlayed.slice(0, 10);
        }
        document.getElementById("review").value = rating.review || "";
    } catch (error) {
        console.error("Failed to load rating:", error);
        message.textContent = "Could not load that rating.";
    }
}

// When the form is submitted, send the new rating to the server.
form.addEventListener("submit", async (event) => {
    event.preventDefault();   // stop the browser from reloading the page

    // Read each input's value into an object shaped like the database.
    const newRating = {
        name: document.getElementById("name").value.trim(),
        rating: Number(document.getElementById("rating").value),
        genre: document.getElementById("genre").value.trim(),
        datePlayed: document.getElementById("datePlayed").value,
        review: document.getElementById("review").value.trim()
    };

    if (newRating.name === "") {
        message.textContent = "Please enter a game title.";
        return;
    }
    if (newRating.rating < 1 || newRating.rating > 10) {
        message.textContent = "Please enter between 1 and 10";
        return;
    }

    // Send it to the server.
    try {
        let url = "/api/ratings";
        let method = "POST";
        if (editId) {
            url = `/api/ratings/${editId}`;
            method = "PUT";
        }
        const response = await fetch(url, {
            method: method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(newRating)
        });
        if (!response.ok) {
            throw new Error(`HTTP Error ${response.status}`);
        }
        window.location.href = "/index.html";   // go back to the ratings list
    } catch (error) {
        console.error("Failed to save rating:", error);
        message.textContent = "Could not save the rating. Please try again.";
    }
});