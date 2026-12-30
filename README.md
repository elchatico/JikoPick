# JikoPick

A mobile-first Kenyan pantry meal picker built with React, TypeScript, Vite, Tailwind CSS, and Lucide.

## Run locally

```sh
npm install
npm run dev
```

JikoPick works without credentials using its built-in Kenyan-inspired recipe collection. To enable Gemini-generated recipes, copy `.env.example` to `.env.local` and add a Gemini API key:

```text
VITE_GEMINI_API_KEY=your-gemini-api-key
```

Vite embeds `VITE_` variables in browser code. This direct Gemini integration is intended for local demos; for a public deployment, call Gemini from a server-side endpoint and keep the API key there.

## Checks

```sh
npm run lint
npm run build
```
