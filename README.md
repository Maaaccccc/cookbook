# My Cookbook

Phone-first recipe app. React + Vite (PWA) / FastAPI / PostgreSQL.

## Run locally
```
cp .env.example .env
docker compose up --build
```
- App: http://localhost:5173 (on your phone: http://YOUR-PC-IP:5173)
- API docs: http://localhost:8000/docs

Note: install-as-app and screen-awake cooking mode need HTTPS (localhost counts). Over plain http on your LAN the site works, but those two features won't.

The API requires a paired device: run `docker compose exec backend python -m app.pair` and enter the code in the app once.

Hosting the site on GitHub Pages and the backend on a home server: see [DEPLOY.md](DEPLOY.md).
