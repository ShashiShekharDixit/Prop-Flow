# PropFlow — Setup Guide

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- npm or yarn

---

## 1. Install Dependencies

```bash
# From project root
npm run install:all
```

Or manually:
```bash
npm install
cd backend && npm install
cd ../frontend && npm install
```

---

## 2. Configure Backend

```bash
cd backend
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/propflow
JWT_SECRET=your-secret-key-change-this
CLIENT_URL=http://localhost:5173

# Optional: Cloudinary for file uploads
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Optional: Email notifications
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your@gmail.com
EMAIL_PASS=your_app_password
```

---

## 3. Seed Demo Data

```bash
cd backend
npm run seed
```

This creates:
| Role   | Email                     | Password     |
|--------|---------------------------|--------------|
| Admin  | admin@propflow.com        | Admin@123    |
| Owner  | owner@propflow.com        | Owner@123    |
| Tenant | tenant1@propflow.com      | Tenant@123   |
| Tenant | tenant2@propflow.com      | Tenant@123   |

---

## 4. Run Development Servers

```bash
# From root — starts both simultaneously
npm run dev

# Or separately:
npm run dev:backend   # port 5000
npm run dev:frontend  # port 5173
```

Visit: **http://localhost:5173**

---

## Architecture

```
propflow/
├── backend/
│   ├── controllers/   — Business logic
│   ├── models/        — MongoDB schemas
│   ├── routes/        — API endpoints
│   ├── services/      — PDF, Notifications, Cron jobs
│   ├── middleware/    — JWT auth, error handler
│   └── server.js      — Express + Socket.IO entry
│
└── frontend/
    └── src/
        ├── components/ — Reusable UI (charts, table, modal)
        ├── context/    — Auth + Socket context
        ├── pages/      — Role-specific dashboards
        │   ├── admin/
        │   ├── owner/
        │   └── tenant/
        └── utils/      — API calls + helpers
```

## API Endpoints

| Module       | Base URL              |
|--------------|-----------------------|
| Auth         | `/api/auth`           |
| Properties   | `/api/properties`     |
| Tenants      | `/api/tenants`        |
| Leases       | `/api/leases`         |
| Payments     | `/api/payments`       |
| Maintenance  | `/api/maintenance`    |
| Dashboard    | `/api/dashboard`      |
| Notifications| `/api/notifications`  |
| Users        | `/api/users`          |

## Features

- ✅ 3 Role dashboards (Admin / Owner / Tenant)
- ✅ Full property CRUD with search & filter
- ✅ Tenant management with ID proof tracking
- ✅ Lease creation with auto payment generation
- ✅ Payment recording + PDF invoice download
- ✅ Maintenance requests with status workflow
- ✅ Real-time notifications via Socket.IO
- ✅ Automated cron: overdue marking, rent reminders, lease expiry alerts
- ✅ Activity audit log
- ✅ JWT auth with role-based guards
- ✅ Revenue charts (Recharts)
- ✅ Occupancy donut chart
- ✅ Sortable, paginated data tables
- ✅ Animated UI (Framer Motion)
