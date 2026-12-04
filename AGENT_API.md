# Portfolio Agent API

This API is deployed as a Vercel Serverless Function at `/api/agent`.

## Authentication
Send `Authorization: Bearer <AGENT_API_SECRET>`. Never expose this value in browser code, source files, logs, or public repositories.

## Supported operations
- `GET /api/agent`: authenticated health check and capability list.
- `POST /api/agent` with `{"action":"list_files"}`: list permitted repository files.
- `POST /api/agent` with `{"action":"read_file","path":"src/App.tsx"}`: read a file.
- `POST /api/agent` with `{"action":"write_file","path":"src/App.tsx","content":"...","message":"Update portfolio copy"}`: create or update a file.

## Safety boundaries
- Repository is fixed to `hanndysini/sabhan-portofolio`.
- Writes are restricted to the `agent-backend` branch.
- File access is restricted to `src/` and `public/`; hidden paths and environment files are rejected.
- File writes are limited to 500 KB.
- GitHub credentials are held only in Vercel environment variables and exchanged for short-lived installation tokens at runtime.
- The API secret is server-side only. Do not add it to Vite client variables (for example, names beginning with `VITE_`).

The Vercel project must have `GITHUB_APP_ID`, `GITHUB_APP_PRIVATE_KEY`, `GITHUB_APP_INSTALLATION_ID`, and `AGENT_API_SECRET` configured.
