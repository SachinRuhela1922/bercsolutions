# Berc Group website

Next.js (App Router) website with an admin panel.

## Run locally

```bash
npm install
cp .env.example .env.local   # then set ADMIN_PASSWORD
npm run dev
```

- Website: http://localhost:3000
- Admin panel: http://localhost:3000/admin

Without `MONGODB_URI` data is saved in `data/db.json` (local only).

## Deploy (Vercel)

1. Create a free MongoDB Atlas cluster and copy its connection string.
2. In Vercel → Project → Settings → Environment Variables add `ADMIN_PASSWORD` and `MONGODB_URI`.
3. Deploy. On the first request the database is filled from `data/seed.json`.

## API

| Method | Route | Access |
| --- | --- | --- |
| GET | `/api/products`, `/api/products/:id` | public (hidden products only for admin) |
| POST, PUT, DELETE | `/api/products`, `/api/products/:id` | admin |
| GET | `/api/categories` | public |
| POST, PUT, DELETE | `/api/categories`, `/api/categories/:key` | admin |
| POST | `/api/queries` | public (website forms) |
| GET, PATCH, DELETE | `/api/queries`, `/api/queries/:id` | admin |
| POST | `/api/admin/login`, `/api/admin/logout` | public |
