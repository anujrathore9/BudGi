# Deployment Guide

## Frontend — Vercel

1. Create a new Vercel project.
2. Connect the GitHub repository: `https://github.com/anujrathore9/BudGi.git`.
3. Set the project root to `BudGi-production/client`.
4. Use the default build command: `npm run build`.
5. Use the default output directory: `dist`.

The included `vercel.json` config file helps Vercel build the nested client app.

## Backend — Render

1. Create a new Web Service on Render.
2. Link the same GitHub repository: `https://github.com/anujrathore9/BudGi.git`.
3. Use branch `main`.
4. Set the build command to:

   ```bash
   cd BudGi-production/server && npm install
   ```

5. Set the start command to:

   ```bash
   cd BudGi-production/server && npm start
   ```

6. Add the required environment variables in Render:
   - `MONGO_URI`
   - `JWT_SECRET`
   - `CLIENT_ORIGIN` (set this to your deployed Vercel frontend URL)
   - Optional: `GROQ_API_KEY`, `EXCHANGE_RATE_API_KEY`, `ALPHA_VANTAGE_API_KEY`, `REDIS_URL`

7. Ensure the server can reach your MongoDB instance and any external integrations.

## Notes

- The backend exposes `/health` for Render health checks.
- The backend requires Node 18 or newer.
- The server will fail to start if `MONGO_URI` or `JWT_SECRET` is missing.
