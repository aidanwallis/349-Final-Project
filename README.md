# GameTrack: CPSC 349/449 Final Project

## Run locally

Install the dependencies, then start the server:

```sh
npm install
npm start
```

Open http://localhost:3000 in your browser. For automatic restarts while
developing, use `npm run dev` instead of `npm start`.

## Database using MongoDB

Install MongoDB Community Server (https://www.mongodb.com/try/download/community)
Optionally, install MongoDB Compass (https://www.mongodb.com/products/tools/compass) and connect to the community server using:
```sh
mongodb://127.0.0.1:27017
```

## Environment Variables

Set these values in `.env` to enable AI recommendations:

```env
OPENAI_API_KEY=your-openai-api-key
IGDB_CLIENT_ID=your-twitch-client-id
IGDB_CLIENT_SECRET=your-twitch-client-secret
# Optional; defaults to gpt-4o-mini
OPENAI_MODEL=gpt-4o-mini
```

The AI Recommender chat uses `OPENAI_API_KEY` on the server and includes up to
20 saved game ratings from the database as recommendation context. The key is never sent to the
browser.
