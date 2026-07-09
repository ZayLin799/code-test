# QHRM — Product Management

Small code test app: a product management website with full CRUD. Next.js serves the frontend and native Next route handlers handle `/api/*`, backed by MongoDB.

## Features

- **List products** — homepage table with serial number, name, price, description, and created time
- **View a product** — click **View** on a row to see its full details in a dialog
- **Add a product** — click **Add Product** to open the form; new products appear in the list immediately
- **Edit a product** — click **Edit** on a row to load it into the form, save, and see the update
- **Delete a product** — click **Delete** on a row (with confirmation) to remove it permanently
- Responsive layout; the table scrolls horizontally on small screens

## Stack

- Next.js (App Router) + React
- Next.js route handlers for the REST API
- MongoDB native driver
- React Query + Axios for data fetching
- Tailwind CSS 4

## Run

```bash
npm install
npm run seed   # optional: inserts a few sample products
npm run dev
```

Open `http://localhost:3000`.

The app reads `.env.local` (copy `.env.example` to start):

```bash
DATABASE_URL=mongodb://localhost:27017/qhrm
PORT=3000
```

For MongoDB Atlas, use this format:

```bash
DATABASE_URL=mongodb+srv://<username>:<password>@<cluster-url>/qhrm?retryWrites=true&w=majority
```

## API

- `GET /api/products` — list all products (newest first)
- `POST /api/products` — create a product (`{ name, price, description? }`)
- `GET /api/products/:id` — fetch a single product
- `PUT /api/products/:id` — update a product
- `DELETE /api/products/:id` — delete a product
- `GET /api/health` — health check

Validation: `name` is required and non-empty; `price` must be a number ≥ 0; `description` is optional. Invalid input returns `400` with a message, and unknown ids return `404`.

## Project Structure

```
src/
  app/                  Pages and API route handlers
    api/products/       Product CRUD endpoints
  components/           ProductDashboard (table + add/edit form)
  provider/             React Query provider
  server/               MongoDB connection + API helpers (server only)
  service/              Axios client used by the frontend
  types/                Shared TypeScript types
scripts/seed.ts         Sample product seeder
```

## Verification

```bash
npm run lint
npm run build
```
