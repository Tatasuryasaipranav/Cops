# 🛡️ COPS v3 — Central Operations Platform for Police Systems

> A full-stack Law & Order Automation Platform built with **Node.js + Express + MySQL** (backend) and **React 18** (frontend).

---

## 📁 Project Structure

```
cops_v3/
├── backend/                        ← Node.js + Express API
│   ├── config/
│   │   ├── db.js                   ← MySQL connection pool
│   │   ├── dbSetup.js              ← Run once to create DB + seed data
│   │   ├── env.js                  ← Environment variable loader
│   │   └── schema.sql              ← Full database schema (all tables)
│   ├── middlewares/
│   │   ├── auth.js                 ← JWT auth + RBAC middleware
│   │   └── errorHandler.js         ← Global error handler
│   ├── routes/                     ← All API route handlers
│   │   ├── admin.js                ← User management & approvals
│   │   ├── auth.js                 ← Login & registration
│   │   ├── chargesheet.js          ← Charge sheet CRUD + PDF
│   │   ├── citizen.js              ← Citizen registry
│   │   ├── complaint.js            ← Complaint management
│   │   ├── court.js                ← Court disposal records
│   │   ├── criminal.js             ← Criminal records
│   │   ├── dashboard.js            ← Dashboard stats
│   │   ├── fir.js                  ← FIR registry + PDF export
│   │   ├── forum.js                ← Internal forum
│   │   ├── license.js              ← License applications
│   │   ├── mq.js                   ← Inter-state message queue
│   │   ├── officer.js              ← Officer management
│   │   ├── poll.js                 ← Polls & voting
│   │   ├── report.js               ← Crime statistics & reports
│   │   ├── seizure.js              ← Property seizure
│   │   ├── station.js              ← Police station management
│   │   ├── traffic.js              ← Traffic challans + PDF
│   │   ├── warrant.js              ← Arrest warrants
│   │   └── zone.js                 ← Zones & districts
│   ├── services/
│   │   └── authService.js          ← Register & login business logic
│   ├── .env                        ← Environment variables (create this)
│   ├── package.json
│   └── server.js                   ← Express app entry point
│
└── frontend/                       ← React 18 SPA
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── common/index.js     ← Shared UI components
    │   │   └── layout/
    │   │       ├── AppLayout.js    ← Protected layout wrapper
    │   │       └── Sidebar.js      ← Navigation sidebar
    │   ├── context/
    │   │   └── AuthContext.js      ← Auth state + JWT management
    │   ├── pages/
    │   │   ├── AdminUsersPage.js   ← User management UI
    │   │   ├── ChargeSheets.js     ← Charge sheets page
    │   │   ├── CitizenRegistryPage.js ← Citizen registry page
    │   │   ├── DashboardPage.js    ← Main dashboard
    │   │   ├── GenericPages.js     ← All other pages (FIR, Complaints, etc.)
    │   │   ├── LoginPage.js        ← Login + Registration
    │   │   └── SeizurePage.js      ← Property seizure page
    │   ├── styles/
    │   │   └── global.css          ← Global dark theme styles
    │   ├── utils/
    │   │   └── api.js              ← Axios instance + all API functions
    │   └── App.js                  ← React Router setup
    ├── config-overrides.js
    └── package.json
```

---

## ⚙️ Prerequisites

Make sure these are installed before starting:

| Tool | Version | Download |
|------|---------|----------|
| Node.js | v18+ (v20 recommended) | https://nodejs.org |
| MySQL | v8.0+ | https://dev.mysql.com/downloads/ |
| Git | Any | https://git-scm.com |

---

## 🚀 Setup & Installation

### Step 1 — Extract the project

Extract `cops_v3_v4.zip` into a folder, e.g.:
```
D:\hacakathon\cops_v3\
```

You should see two folders inside: `backend\` and `frontend\`.

---

### Step 2 — Configure the Backend Environment

Navigate to the `backend` folder and create a `.env` file:

```
D:\hacakathon\cops_v3\backend\.env
```

Paste this content and update the values to match your MySQL setup:

```env
# Server
PORT=5000
NODE_ENV=development

# MySQL Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=cops_db
DB_USER=root
DB_PASS=your_mysql_password_here

# JWT
JWT_SECRET=cops_jwt_super_secret_change_in_production_2024
JWT_EXPIRES_IN=8h

# CORS
CLIENT_URL=http://localhost:3000
```

> ⚠️ **Important:** Replace `your_mysql_password_here` with your actual MySQL root password.

---

### Step 3 — Install Backend Dependencies

```cmd
cd D:\hacakathon\cops_v3\backend
npm install
```

---

### Step 4 — Setup the Database

> ⚠️ If you ran `dbSetup.js` before with an older broken version, drop the old database first:
> ```sql
> -- Run in MySQL Workbench or mysql CLI:
> DROP DATABASE IF EXISTS cops_db;
> ```

Then run the setup script:

```cmd
cd D:\hacakathon\cops_v3\backend
node config/dbSetup.js
```

Expected output:
```
✅  MySQL connected
✅  Database "cops_db" ready
✅  Schema applied
✅  Sample data seeded

  Login credentials:
  admin@cops.gov.in     / Admin@1234
  sho@begumpet.gov.in   / Officer@1234
  priya@begumpet.gov.in / Officer@1234
  venkat@traffic.gov.in / Traffic@1234
  mag@courts.gov.in     / Mag@1234
  citizen@example.com   / Citizen@1234
```

---

### Step 5 — Start the Backend Server

```cmd
cd D:\hacakathon\cops_v3\backend
node server.js
```

Expected output:
```
🛡  COPS v3 — Law & Order Automation Platform
   API     → http://localhost:5000/api
   Health  → http://localhost:5000/api/health
```

> Test it: Open http://localhost:5000/api/health in your browser — you should see `{"success":true}`.

---

### Step 6 — Install Frontend Dependencies

Open a **new terminal window**:

```cmd
cd D:\hacakathon\cops_v3\frontend
npm install
```

---

### Step 7 — Start the Frontend

```cmd
cd D:\hacakathon\cops_v3\frontend
npm start
```

The app will open automatically at **http://localhost:3000**

---

## 🔐 Demo Login Credentials

| Role | Email | Password | Access |
|------|-------|----------|--------|
| **Admin** | admin@cops.gov.in | Admin@1234 | Full system access |
| **SHO** | sho@begumpet.gov.in | Officer@1234 | Station management |
| **Officer** | priya@begumpet.gov.in | Officer@1234 | Case management |
| **Traffic Inspector** | venkat@traffic.gov.in | Traffic@1234 | Traffic challans |
| **Magistrate** | mag@courts.gov.in | Mag@1234 | Warrant approvals |
| **Citizen** | citizen@example.com | Citizen@1234 | Citizen portal |

---

## 🗺️ Pages & Features

### Admin
| Page | URL | Description |
|------|-----|-------------|
| Dashboard | `/dashboard` | Stats, charts, overview |
| User Management | `/admin/users` | Approve/reject user accounts |
| Pending Approvals | `/admin/pending` | Officer registration queue |

### Police Stations
| Page | URL | Description |
|------|-----|-------------|
| Manage Stations | `/stations` | Add/view police stations |
| Officers | `/officers` | All officers list with ranks |
| Zones & Districts | `/zones` | Geographic zones management |

### Case Management
| Page | URL | Description |
|------|-----|-------------|
| Complaints | `/complaints` | File and track complaints |
| FIR Registry | `/fir` | Register FIRs, export PDF |
| Charge Sheets | `/chargesheet` | File charge sheets |
| Property Seizure | `/seizure` | Seized evidence records |
| Court Disposal | `/court` | Court outcomes & judgements |
| Criminal Records | `/criminals` | Criminal database + most wanted |

### Traffic & Judicial
| Page | URL | Description |
|------|-----|-------------|
| Traffic Challans | `/traffic` | Issue challans, export PDF |
| Arrest Warrants | `/warrants` | Request & magistrate approval |

### Citizen Services
| Page | URL | Description |
|------|-----|-------------|
| Citizen Portal | `/citizen` | Citizen's own complaints & licenses |
| Licenses | `/licenses` | License application management |
| Citizen Registry | `/citizen-registry` | Registered citizens list |

### Intelligence & Communication
| Page | URL | Description |
|------|-----|-------------|
| Reports | `/reports` | Crime stats, daily reports |
| Inter-State MQ | `/interstate` | Cross-state intelligence sharing |
| Forum & Polls | `/forum` | Internal communication board |

---

## 🗄️ Database Tables

The schema creates these 20 tables automatically:

```
states               districts            zones
police_stations      departments          users
approval_log         complaints           firs
charge_sheets        property_seizure     court_disposal
criminals            traffic_challans     warrants
license_applications forum_posts          forum_replies
polls / poll_options / poll_votes         mq_messages
```

---

## 🔧 API Endpoints Reference

All endpoints are prefixed with `/api`.

### Auth
```
POST /api/auth/register     — Register new user
POST /api/auth/login        — Login, returns JWT token
GET  /api/auth/me           — Get current user info
```

### Admin
```
GET  /api/admin/users           — List all users
GET  /api/admin/pending-users   — Pending approval queue
POST /api/admin/approve/:id     — Approve a user
POST /api/admin/reject/:id      — Reject a user
DELETE /api/admin/user/:id      — Delete a user
```

### Case Management
```
GET  /api/complaints/list       GET  /api/firs/list
POST /api/complaints/create     POST /api/firs/create
POST /api/complaints/assign     POST /api/firs/update
                                GET  /api/firs/export_pdf

GET  /api/chargesheets/list     GET  /api/seizures/list
POST /api/chargesheets/create   POST /api/seizures/create
GET  /api/chargesheets/export_pdf

GET  /api/courts/list           GET  /api/criminals/list
POST /api/courts/create         POST /api/criminals/create
                                POST /api/criminals/update
```

### Traffic & Warrants
```
GET  /api/traffic/list          GET  /api/warrants/list
POST /api/traffic/create        POST /api/warrants/request
GET  /api/traffic/export_pdf    POST /api/warrants/action
```

### Citizen Services
```
GET  /api/licenses/list         GET  /api/citizens/list
POST /api/licenses/apply
POST /api/licenses/approve
```

---

## 🛠️ Troubleshooting

### `Cannot find module 'dbSetup.js'`
You are in the wrong directory. Make sure you are inside the `backend` folder:
```cmd
cd D:\hacakathon\cops_v3\backend
node config/dbSetup.js
```

### `Unknown column 'officer_rank' in field list` or similar column errors
The old database has a broken schema. Drop it and re-run setup:
```sql
DROP DATABASE IF EXISTS cops_db;
```
```cmd
node config/dbSetup.js
```

### `ECONNREFUSED` — Cannot connect to MySQL
- Make sure MySQL service is running (check Windows Services or MySQL Workbench)
- Verify your `.env` DB_PASS is correct

### Frontend shows `Failed to load data` on every page
- Make sure the backend is running on port 5000
- Check that `.env` exists in the `backend` folder
- Verify the backend started without errors

### `npm ERR! missing package.json`
You extracted into the wrong folder. The correct structure must be:
```
your_folder\
  backend\package.json   ← must exist here
  frontend\package.json  ← must exist here
```

---

## 👥 Role Permissions

| Action | Admin | SHO | Officer | Traffic Inspector | Magistrate | Citizen |
|--------|-------|-----|---------|-------------------|------------|---------|
| Create records | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| Edit records | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| Delete records | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Approve users | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Approve warrants | ✅ | ❌ | ❌ | ❌ | ✅ | ❌ |
| File complaints | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ |
| View all data | ✅ | ❌ | ❌ | ❌ | ✅ | ❌ |

---

## 📦 Tech Stack

**Backend**
- Node.js v20 + Express v5
- MySQL 8 + mysql2 driver
- JWT (jsonwebtoken) for authentication
- bcryptjs for password hashing
- PDFKit for PDF generation

**Frontend**
- React 18 + React Router v6
- Axios for HTTP requests
- Custom dark theme CSS (no external UI library)

---
