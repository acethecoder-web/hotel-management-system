# React + Vite

## Render deployment

The API uses an HttpOnly cookie for authentication. When the frontend and API are on separate `onrender.com` hostnames, browsers can treat the API cookie as third-party storage and block it. To keep authenticated requests same-origin:

1. In the frontend Render Static Site settings, remove `VITE_API_URL` (or set it to an empty value) so API calls use the frontend hostname.
2. Add a **Rewrite** rule with source `/api/*` and destination `https://hotel-management-system-7347.onrender.com/api/*`. Place it before any catch-all SPA rewrite such as `/*` → `/index.html`.
3. Set the API service's `NODE_ENV` to `production` and `CLIENT_URL` to the frontend origin only, without a path or trailing slash: `https://hotel-management-system-frontend1.onrender.com`.

Use a rewrite, not a redirect; a redirect would send the browser back to the separate API hostname.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
