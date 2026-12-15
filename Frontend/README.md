# Patient Admission Management – Frontend

React + Vite client for the Patient Admission Management App. It talks to the Django REST API in `../Backend`.

## Run locally

```bash
npm install
npm run dev
```

The dev server runs at `http://localhost:5173`. By default the API base URL is `http://127.0.0.1:8000/api/`. To point the app at another backend, copy `.env.example` to `.env` and set `VITE_API_URL`.

## Scripts

- `npm run dev` – start the Vite development server
- `npm run lint` – run ESLint
- `npm run build` – create the production build in `dist/`
- `npm run preview` – preview the production build

See the [root README](../README.md) for full-stack setup, validation rules, API details, screenshots and deployment notes.
