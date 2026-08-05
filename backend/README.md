# Services Marketplace – Backend

Node.js (Express) + MongoDB backend for one-city services marketplace.

## Setup

1. **Copy environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and set `MONGODB_URI` (e.g. MongoDB or Atlas).

2. **Install and run**
   ```bash
   npm install
   npm run dev
   ```
   Server runs on `PORT` (default 5000). Health: `GET /health`.

## Project structure (Step 1)

```
backend/
├── src/
│   ├── index.js          # Express app, CORS, route mounting
│   ├── config/
│   │   └── db.js         # Mongoose connection
│   ├── constants/
│   │   └── roles.js      # ADMIN, PROVIDER, CUSTOMER
│   ├── middleware/
│   │   ├── roleAuth.js   # requireRole(...) for protected routes
│   │   └── README.md
│   └── routes/
│       ├── admin.js      # /api/admin
│       ├── provider.js   # /api/provider
│       └── customer.js   # /api/customer
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## API base paths

- `GET /health` – health check
- `/api/admin` – admin APIs (Step 3)
- `/api/provider` – service provider APIs (Step 4)
- `/api/customer` – customer APIs (Step 6)
