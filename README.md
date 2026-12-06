# SuadTech

Digital studio and project portfolio for Suadik Husseini, built with a React + Vite frontend and an Express backend.

## Overview

This project presents:

- a responsive portfolio landing page
- project highlights and professional profile sections
- a local upload dashboard for registering and running project codebases
- a portfolio chatbot with profile-based responses
- a contact-ready backend service

## Tech Stack

Frontend:

- React
- Vite
- CSS

Backend:

- Node.js
- Express
- Nodemailer

## Project Structure

```text
suadik-portfolio/
├─ src/              # frontend source
├─ server/           # Express backend
├─ public/           # static assets
├─ package.json      # frontend scripts
└─ README.md
```

## Local Development

Install frontend dependencies from the project root:

```bash
npm install
```

Install backend dependencies from the `server` folder:

```bash
cd server
npm install
```

Run the frontend from the project root:

```bash
npm run dev
```

Run the backend from the project root in a second terminal:

```bash
npm run server
```

For the owner dashboard, set `ENABLE_LOCAL_PROJECT_RUNNER=true` and
`DASHBOARD_OWNER_KEY` in the ignored `server/.env` file. Generate a unique key
with `node -p "require('node:crypto').randomBytes(32).toString('hex')"` and restart
the backend. The runner only listens on `127.0.0.1`. Open the local dashboard and
enter the key to sign in:

```text
http://127.0.0.1:5173/#dashboard
```

The browser keeps the key in memory until sign-out or a page reload. The public
Projects page shows the portfolio catalog and its demo links.

The dashboard can register a local codebase path or upload a clean source folder. For MERN
projects, add your MongoDB connection string in `server/.env` as `MONGO_URI`, or paste it
into the dashboard's MongoDB URL field for that project. Uploaded projects and dashboard data
are stored locally under `server/uploads/` and `server/data/`, which are ignored by Git.
Only register or upload code you trust to run on your machine. For remote reviewers,
use the Projects page's live demo and codebase links.

Alternative backend command from inside `server/`:

```bash
cd server
npm start
```

## Production Build

Create the frontend production build:

```bash
npm run build
```

Preview the production frontend locally:

```bash
npm run preview
```

## Deployment

### Frontend

You can deploy the frontend to:

- Vercel
- Netlify
- GitHub Pages

Build command:

```bash
npm run build
```

Publish directory:

```bash
dist
```

### Backend

You can deploy the backend separately to:

- Render
- Railway
- Fly.io

Backend start command:

```bash
cd server && npm start
```

If you deploy with a platform dashboard, make sure the backend service points to the `server` directory and has its required environment variables configured.

## Contact Information Used In The Portfolio

- Name: Suadik Husseini
- Location: Ghana
- Phone: +233 257 936 341
- Email: suadikhussein2323@email.com
- GitHub: https://github.com/suadik-error
- Portfolio: https://suadikportfolio.com

## Featured Project

Live demo:

- E-commerce project: https://e-commerce-1-5umj.onrender.com

## Notes

- The frontend and backend are separate runtime processes.
- The current chatbot uses portfolio profile data from the frontend.
- The backend contact route is in `server/server.js`.

## GitHub Push

This workspace currently does not contain a `.git` directory, so it is not an active Git repository in this environment.

Once the project is connected to GitHub, the usual commands are:

```bash
git init
git add .
git commit -m "Add portfolio UI updates and deployment-ready README"
git branch -M main
git remote add origin <your-github-repo-url>
git push -u origin main
```
