const express = require('express');
const path = require('path');
const http = require('http');
const mongoose = require('mongoose');
const cors = require('cors');
const { Server } = require('socket.io');
const Rating = require('./models/Rating'); // Import the Rating model
require('dotenv').config(); // Load environment variables from .env file

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json()); // To parse JSON request bodies
app.use(express.static(path.join(__dirname, 'public')));

// MongoDB Connection
mongoose.connect('mongodb://127.0.0.1:27017/gameRatingDB')
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('Connection failed:', err));

// Socket.IO integration



////////////
// Routes //
////////////

// Get every rating in the database.
app.get('/api/ratings', async (req, res) => {
    try {
        const ratings = await Rating.find();
        res.json(ratings);
    } catch (error) {
        console.error('Failed to get ratings:', error);
        res.status(500).json({ error: 'Failed to get ratings' });
    }
});

app.get('/api/ratings/:id', async (req, res) => {
    try {
        const rating = await Rating.findById(req.params.id);
        if (!rating) {
            return res.status(404).json({ error: 'Cannot find rating for id' });
        }
        res.json(rating);
    } catch (error) {
        console.error('Failed to get rating:', error);
        res.status(400).json({ error: 'Cannot find id' });
    }
});

// Create a new rating.
app.post('/api/ratings', async (req, res) => {
    try {
        const newRating = await Rating.create(req.body);
        res.status(201).json(newRating);
    } catch (error) {
        console.error('Failed to create rating:', error);
        res.status(400).json({ error: 'Cannot create new rating' });
    }
});

app.put('/api/ratings/:id', async (req, res) => {
    try {
        const updated = await Rating.findByIdAndUpdate(
            req.params.id,                                 // which rating
            req.body,                                 // the new values
            { new: true, runValidators: true }
        );
        if (!updated) {
            return res.status(404).json({ error: 'Cannot find id' });
        }
        res.json(updated);
    } catch (error) {
        console.error('Failed to update rating:', error);
        res.status(400).json({ error: 'Cannot update rating' });
    }
});

app.delete('/api/ratings/:id', async (req, res) => {
    try {
        const removed  = await Rating.findByIdAndDelete(req.params.id);
        if (!removed) {
            return res.status(404).json({ error: 'Cannot find id' });
        }
        res.status(200).json({ message: 'Rating Deleted'})
    } catch (error) {
        console.error('Failed to remove', error);
        res.status(400).json({ error: 'Cannot remove' });
    }
});


// Steam Web API

// Search for a game on Steam using the games name as a search term. 
// Returns a list of games that match the search term.
app.get('/api/steam/storesearch', async (req, res) => {
    const term = req.query.term;

    if (typeof term !== 'string' || !term.trim()) {
        return res.status(400).json({error: 'No search term provided.'});
    }

    const params = new URLSearchParams({
        term: term.trim(),
        l: 'english',
        cc: 'US'
    });

    try {
        const steamResponse = await fetch(
          `https://store.steampowered.com/api/storesearch/?${params}`
        );

        if (!steamResponse.ok) {
            console.error(`Steam API returned ${steamResponse.status}`);
            return res.status(502).json({error: 'Failed to fetch Steam search results.'});
        }

        const data = await steamResponse.json();
        res.json(data);
    } catch (error) {
        console.error('Failed to fetch Steam search:', error);
        res.status(502).json({error: 'Failed to fetch Steam search results.'});
    }
});

// IGDB API

let cachedIgdbToken;
let tokenExpiresAt = 0;
let tokenRequest;

// Helper function to handle IGDB token requests
async function getIgdbToken() {
    if (cachedIgdbToken && Date.now() < tokenExpiresAt) {   // Check if chached token is still valid
        return cachedIgdbToken;
    }

    if (!tokenRequest) {
        tokenRequest = (async () => {
            const clientId = process.env.IGDB_CLIENT_ID;
            const clientSecret = process.env.IGDB_CLIENT_SECRET;

            if (!clientId || !clientSecret) {
                throw new Error('Missing IGDB OAuth credentials');
            }

            const params = new URLSearchParams({
                client_id: clientId,
                client_secret: clientSecret,
                grant_type: 'client_credentials'
            });

            const response = await fetch(
                `https://id.twitch.tv/oauth2/token?${params}`,
                { method: 'POST' }
            );

            if (!response.ok) {
                throw new Error(`IGDB OAuth returned ${response.status}`);
            }

            const data = await response.json();
            if (!data.access_token || !Number.isFinite(data.expires_in)) {
                throw new Error('IGDB OAuth returned an invalid token response');
            }

            cachedIgdbToken = data.access_token;
            tokenExpiresAt = Date.now() + (data.expires_in - 60) * 1000; // Set token to expire 60 seconds before actual expiration to avoid using a token as it expires
            return cachedIgdbToken;
        })().finally(() => {
            tokenRequest = undefined;  
        });
    }

    return tokenRequest;
}

// Search IGDB for a game using a name as a search term
app.get('/api/igdb/titlesearch', async (req, res) => {
    const title = req.query.title;

    if (typeof title !== 'string' || !title.trim()) {
        return res.status(400).json({ error: 'A game title is required.' });
    }

    try {
        const token = await getIgdbToken();
        const query = `search ${JSON.stringify(title.trim())};
            fields *;
            limit 10;`;

        const igdbResponse = await fetch('https://api.igdb.com/v4/games', {
            method: 'POST',
            headers: {
                'Client-ID': process.env.IGDB_CLIENT_ID,
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'text/plain'
            },
            body: query
        });

        if (!igdbResponse.ok) {
            console.error(`IGDB search returned ${igdbResponse.status}`);
            return res.status(502).json({ error: 'Failed to search IGDB.' });
        }

        res.json(await igdbResponse.json());
    } catch (error) {
        console.error('Failed to search IGDB:', error);
        res.status(502).json({ error: 'Failed to search IGDB.' });
    }
});

// Start the server
app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
});