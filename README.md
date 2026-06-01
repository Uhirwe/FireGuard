# FireGuard Pro — Fire Extinguisher Management System

A full-stack enterprise application for managing fire extinguishers, inspections, customers, service requests, and compliance reporting.

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| **Backend** | Node.js, Express, MySQL, JWT, Swagger |
| **Frontend** | React (Vite), Tailwind CSS, Recharts, React Hook Form |
| **Architecture** | Controller → Service → Repository pattern |

## Features

- JWT authentication with role-based access control (Admin, Inspector, Customer Service Officer)
- Customer, Fire Extinguisher, Inspection, Service Request, and Notification CRUD
- Automatic expiry status updates (Expiring Soon within 30 days, Expired after date)
- Auto-generated notifications for expiring/expired extinguishers
- Dashboard with charts and analytics
- Reports: expired, expiring soon, inspections, services, notifications, audit logs
- Search, filtering, pagination on all list views
- Audit logging for all mutations
- Swagger API documentation

## Project Structure

```
fire-extinguisher-system/
├── backend/
│   ├── src/
│   │   ├── config/          # Database & Swagger config
│   │   ├── controllers/     # HTTP request handlers
│   │   ├── database/        # Schema, migrations, seed
│   │   ├── dto/             # Validators & mappers
│   │   ├── exceptions/      # Custom error classes
│   │   ├── jobs/            # Cron jobs (status updates)
│   │   ├── middleware/      # Error handler
│   │   ├── repositories/    # Data access layer
│   │   ├── routes/          # API routes
│   │   ├── security/        # JWT & auth middleware
│   │   ├── services/        # Business logic
│   │   └── server.js        # Entry point
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── context/         # Auth context
│   │   ├── hooks/           # Custom hooks
│   │   ├── lib/             # API client & constants
│   │   └── pages/           # Route pages
│   └── package.json
└── README.md
```

## Prerequisites

- Node.js 18+
- MySQL 8.0+ (or MariaDB 10.5+)
- npm or yarn

## Setup Instructions

### 1. Database Setup

```bash
# Log in to MySQL and create the database
mysql -u root -p

CREATE DATABASE fire_extinguisher_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;
```

### 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MySQL credentials (host, port, user, password)

npm run db:migrate   # Create tables
npm run db:seed      # Seed demo data
npm run dev          # Start on http://localhost:5001
```

### 3. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
npm run dev          # Start on http://localhost:5173
```

### 4. Access the Application

- **Frontend:** http://localhost:5173
- **API:** http://localhost:5001
- **Swagger Docs:** http://localhost:5001/api-docs

## Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@fireguard.com | Password123! |
| Inspector | inspector@fireguard.com | Password123! |
| CS Officer | cs@fireguard.com | Password123! |

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/profile` | Get profile |

### Customers
| Method | Endpoint | Description | Roles |
|--------|----------|-------------|-------|
| GET | `/api/customers` | List (paginated) | All |
| GET | `/api/customers/:id` | Get by ID | All |
| POST | `/api/customers` | Create | Admin, CS Officer |
| PUT | `/api/customers/:id` | Update | Admin, CS Officer |
| DELETE | `/api/customers/:id` | Deactivate | Admin |

### Fire Extinguishers
| Method | Endpoint | Description | Roles |
|--------|----------|-------------|-------|
| GET | `/api/extinguishers` | List (paginated) | All |
| GET | `/api/extinguishers/:id` | Get by ID | All |
| POST | `/api/extinguishers` | Create | All |
| PUT | `/api/extinguishers/:id` | Update | Admin, Inspector |
| DELETE | `/api/extinguishers/:id` | Delete | Admin |

### Inspections
| Method | Endpoint | Description | Roles |
|--------|----------|-------------|-------|
| GET | `/api/inspections` | List (paginated) | All |
| POST | `/api/inspections` | Create | Admin, Inspector |
| PUT | `/api/inspections/:id` | Update | Admin, Inspector |
| DELETE | `/api/inspections/:id` | Delete | Admin |

### Service Requests
| Method | Endpoint | Description | Roles |
|--------|----------|-------------|-------|
| GET | `/api/service-requests` | List (paginated) | All |
| POST | `/api/service-requests` | Create | All |
| PUT | `/api/service-requests/:id` | Update | All |
| DELETE | `/api/service-requests/:id` | Delete | Admin |

### Notifications
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/notifications` | List notifications |
| PATCH | `/api/notifications/mark-all-read` | Mark all read |
| GET | `/api/notifications/unread-count` | Unread count |

### Dashboard & Reports
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard/stats` | Dashboard analytics |
| GET | `/api/reports/expired` | Expired extinguishers report |
| GET | `/api/reports/expiring-soon` | Expiring soon report |
| GET | `/api/reports/inspections` | Inspection report |
| GET | `/api/reports/services` | Service report |
| GET | `/api/reports/notifications` | Notification report |
| GET | `/api/reports/audit-logs` | Audit logs (Admin only) |

## Business Rules

1. **Expiring Soon:** Extinguishers within 30 days of expiry are auto-marked `EXPIRING_SOON`
2. **Expired:** Extinguishers past expiry date are auto-marked `EXPIRED`
3. **Notifications:** System creates notification records when status changes to expiring/expired
4. **Inspections:** `NEEDS_SERVICE` result sets extinguisher to `UNDER_MAINTENANCE`
5. **Cron Job:** Status updates run daily at midnight and on server startup

## Role Permissions

| Feature | Admin | Inspector | CS Officer |
|---------|-------|-----------|------------|
| Dashboard | ✅ | ✅ | ✅ |
| Customers CRUD | ✅ | View | ✅ |
| Extinguishers CRUD | ✅ | ✅ | Create/View |
| Inspections | ✅ | ✅ | View |
| Service Requests | ✅ | ✅ | ✅ |
| Notifications | ✅ | ✅ | ✅ |
| Reports | ✅ | ✅ | ✅ |
| Audit Logs | ✅ | ❌ | ❌ |
| User Management | ✅ | ❌ | ❌ |

## License

MIT
