# SweetCloud Frontend

Next.js dashboard for the SweetCloud deployment platform.

## Development

```bash
cp .env.example .env.local
npm install
npm run dev
```

The dashboard runs on:

```text
http://localhost:3000
```

The backend API URL is configured with:

```env
NEXT_PUBLIC_API_URL=http://localhost:8080
```

## Checks

```bash
npm run lint
npm run build
```
