# Video SEO Pro (Gemini)
Pure HTML/CSS/JS frontend + a single serverless function using Google Gemini.

## Deploy
1) Create a new Vercel project and upload this folder as a ZIP.
2) In Vercel Project → Settings → Environment Variables, add:
   - `GEMINI_API_KEY` = your Gemini API key
3) Redeploy.

## Files
- `index.html`, `style.css`, `script.js` — static frontend
- `api/generate.js` — serverless backend (CJS) calling Gemini
- `vercel.json` — minimal config (no catch-all; static files are served by default)
