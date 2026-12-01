# CampusRent

A campus item rental marketplace where students can list items for rent, request rentals, post item requests, and send or accept offers.

## Tech Stack

- **Frontend (`client/`):** React 19, Vite
- **Backend (`server/`):** Node.js, Express 5, Mongoose, MongoDB Atlas

## Features

- **Item Listings:** Browse, search, and filter campus items across categories (`Books`, `Electronics`, `Sports Equipment`, `Clothing`, `Tools`, `Other`), or post a new listing.
- **Rental Requests:** Request an item for specific dates with automatic total calculation (daily rate × days + 4% platform fee) and accept/decline management.
- **Item Requests & Offers:** Post requests for items you need with dates and optional budget, receive offers from owners, and accept or decline offers.

## Project Structure

```text
.
├── client/          # React + Vite frontend
├── server/          # Express + Mongoose API
└── render.yaml      # Render deployment config for the API
```

## Local Setup

### 1. Backend (`server/`)

```bash
cd server
npm install
```

Create `server/.env` from `server/.env.example`:

```env
MONGODB_URI=mongodb+srv://DB_USER:DB_PASSWORD@YOUR_CLUSTER.mongodb.net/campusrent?retryWrites=true&w=majority
PORT=5000
```

Start the API server:

```bash
npm run dev
```

The backend runs at `http://localhost:5000` and seeds 3 starter listings automatically if the `listings` collection is empty.

### 2. Frontend (`client/`)

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173/` in your browser. By default, the client connects to `http://localhost:5000` when `VITE_API_URL` is not set.

## API Endpoints

- `GET /` — API status
- `GET /api/health` — API and MongoDB connection status
- `GET /api/listings` — List all items
- `POST /api/listings` — Create a listing
- `GET /api/requests` — List all rental requests
- `POST /api/listings/:id/requests` — Create a rental request for a listing
- `PATCH /api/requests/:id` — Accept or decline a rental request
- `GET /api/item-requests` — List all item requests and their offers
- `POST /api/item-requests` — Create an item request
- `POST /api/item-requests/:id/offers` — Submit an offer on an item request
- `PATCH /api/offers/:id` — Accept or decline an offer

## Deployment

### Backend on Render

Use `render.yaml` or create a Web Service with:
- **Root Directory:** `server`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Environment Variables:**
  - `MONGODB_URI` — Your MongoDB Atlas connection string
  - `CLIENT_ORIGIN` *(optional)* — Comma-separated allowed frontend URLs for CORS (e.g. `https://your-app.vercel.app`)

### Frontend on Vercel

Create a project with:
- **Root Directory:** `client`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variable:**
  - `VITE_API_URL` — Your deployed Render backend URL (e.g. `https://campusrent-api.onrender.com`)
