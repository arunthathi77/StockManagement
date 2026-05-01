# 🏭 Smart Inventory Spare Management System
### Owner Module — Full Stack (React + Node.js + PostgreSQL)

---

## 📁 Project Structure

```
StockManagement/
├── client/          ← React Frontend (Vite)
└── server/          ← Node.js + Express Backend
```

---

## ⚙️ Prerequisites

Install the following before running:

| Tool | Download |
|------|----------|
| Node.js (v18+) | https://nodejs.org/en/download |
| PostgreSQL (v14+) | https://www.postgresql.org/download/windows/ |

---

## 🗄️ Step 1 — Setup PostgreSQL Database

1. Open **pgAdmin** or **psql** command line
2. Create the database:
   ```sql
   CREATE DATABASE stockdb;
   ```
3. Open the file `server/models/schema.sql`
4. Run it in pgAdmin's Query Tool (connected to `stockdb`), or via psql:
   ```bash
   psql -U postgres -d stockdb -f server/models/schema.sql
   ```

This creates all tables and inserts sample data including an owner account.

**Default owner login credentials (from seed data):**
- Username: `owner`
- Password: `owner123`

---

## 🔧 Step 2 — Configure Backend

Open `server/.env` and update your PostgreSQL password if it differs:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres       ← Change this to your actual password
DB_NAME=stockdb
JWT_SECRET=smart_inventory_secret_key_2024
JWT_EXPIRES_IN=24h
```

---

## 🚀 Step 3 — Install & Run Backend

Open a terminal in `StockManagement/server/`:

```bash
npm install
npm run dev
```

You should see:
```
✅ Connected to PostgreSQL database
🚀 Smart Inventory Server running on http://localhost:5000
```

Test it: http://localhost:5000/api/health

---

## 💻 Step 4 — Install & Run Frontend

Open a **second terminal** in `StockManagement/client/`:

```bash
npm install
npm run dev
```

Open your browser: **http://localhost:5173**

---

## 🔐 Step 5 — Login

Use the default owner credentials:
- **Username:** `owner`
- **Password:** `owner123`

Or register a new owner account via the Register page.

---

## 📊 Owner Dashboard Features

| Section | What It Does |
|---------|-------------|
| Dashboard | Stats overview, charts, quick actions |
| Stock Update | Add / Edit / Delete spare parts |
| Spare Prices | Inline price editing with Enter key |
| Payments | View payments, mark as paid |
| Order Receive | Accept pending orders |
| Order Cancel | Cancel orders with reason |
| User Block | Toggle block/unblock customers |
| User Report | View full activity audit log |

---

## 🌐 API Endpoints Summary

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/login` | Owner login |
| POST | `/api/auth/register` | Register |
| GET | `/api/stock` | All products |
| POST | `/api/stock` | Add product |
| PUT | `/api/stock/:id` | Update product |
| DELETE | `/api/stock/:id` | Delete product |
| PUT | `/api/price/:id` | Update price |
| GET | `/api/orders` | All orders |
| PUT | `/api/orders/:id/accept` | Accept order |
| PUT | `/api/orders/:id/cancel` | Cancel order |
| GET | `/api/payments` | All payments |
| PUT | `/api/payments/:id` | Mark paid |
| GET | `/api/users` | All customers |
| PUT | `/api/users/:id/block` | Block/unblock |
| GET | `/api/reports` | Activity log |

---

## 🎨 Tech Stack

- **Frontend:** React 18, Vite, React Router v6, Axios, Recharts, React Icons
- **Backend:** Node.js, Express, bcryptjs, JWT, pg (node-postgres)
- **Database:** PostgreSQL
- **Theme:** Red gradient, Inter font, Glassmorphism cards

---

## ❗ Troubleshooting

| Problem | Fix |
|---------|-----|
| `npm not recognized` | Install Node.js from nodejs.org and restart terminal |
| `DB connection error` | Check DB_PASSWORD in `.env`, ensure PostgreSQL is running |
| `CORS error` | Make sure backend is running on port 5000 |
| Login says "Only owners can login" | Make sure role is `owner` in users table |
