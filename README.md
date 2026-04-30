# Deal It Static Website

This project is now a static website built with:

- HTML5
- CSS3
- Bootstrap 5
- Vanilla JavaScript

The old Next.js app and related build files have been removed.

## Project Structure

```text
.
├── index.html
├── pages/
├── components/
├── assets/
├── css/
├── js/
├── Dockerfile
└── docker-compose.yaml
```

## Run Locally

You can serve the project with any static HTTP server.

### Option 1: Python

From the project root:

```bash
python3 -m http.server 3000
```

Open:

```text
http://localhost:3000
```

### Option 2: VS Code Live Server

Open `index.html` with Live Server.

### Option 3: Docker

Build and run:

```bash
docker compose up --build
```

Open:

```text
http://localhost:3000
```

## Notes

- `pages/landing.html` assembles the landing page from reusable partials.
- Section partials live in `components/landing/`.
- Shared behavior is in `js/main.js`.
- Shared styling is in `css/style.css`.
