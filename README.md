# Smart Waste Management – Waste Collection Requests and Tracking System

A full-stack MERN web application (**MongoDB, Express.js, React.js, Node.js**) designed to modernize municipal and community waste collection. Citizens can submit categorized waste pickup requests and track their live progress on a visual timeline, Waste Collectors can manage assigned pickups and update status on the go, and Administrators can review requests, assign collectors, schedule pickups, manage users, and inspect analytics & reports.

---

## Technology Stack

### Frontend
- **React.js (Vite)** with **JavaScript (ES6+)**
- **HTML5 & CSS3** (Custom responsive green/white environmental dashboard UI)
- **React Router DOM** (Role-based protected routes)
- **Axios** (HTTP client with JWT interceptor)
- **Recharts** & **Lucide React** (Interactive charts and icons)

### Backend
- **Node.js** & **Express.js** (RESTful API architecture)
- **JWT (`jsonwebtoken`)** (Stateless authentication & role-based access control)
- **bcryptjs** (Secure password hashing)
- **Multer** (Optional waste photo uploads)
- **CORS & dotenv** (Cross-origin security and environment configuration)

### Database
- **MongoDB** & **Mongoose ODM** (`User`, `WasteRequest`, `StatusHistory`, `Notification`)

---

## Key Features by Role

### 1. Citizen / User
- **Dashboard:** View total, pending, assigned/active, completed, and recent waste collection requests.
- **Create Waste Collection Request:** Submit requests with waste type (`Organic`, `Plastic`, `Paper`, `E-waste`, `Metal`, `Mixed waste`, `Other`), approximate quantity, pickup address, landmark, preferred date & time slot, priority (`Normal`, `Urgent`), description, and optional photo upload. Generates a unique Request ID (e.g., `SWM-2026-1003`).
- **Track Waste Request:** Visual step-by-step tracking timeline (`Request Submitted → Approved → Collector Assigned → Pickup Scheduled → Waste Collected → Completed`) with timestamps, actor names, and remarks.
- **My Requests:** Search, filter by status/waste type, sort by date, view details, and cancel requests before collection.
- **Notifications & Profile:** Receive status alerts and update profile info or password.

### 2. Waste Collector
- **Collector Dashboard:** View assigned requests, today's pickups, pending pickups, and completed pickups.
- **Assigned Requests:** Filter/search assigned tasks with citizen contact, address, waste type, quantity, priority, and pickup slot.
- **Pickup Details & Status Updates:** One-click actions (**Start Pickup**, **Mark as Collected**, **Mark as Completed**) with optional remarks stored in `StatusHistory`.
- **Notifications & Profile:** View assignments and update vehicle/zone info or password.

### 3. Admin
- **Admin Dashboard:** 8 KPI cards + 4 interactive charts (Requests by Status, Waste Type Distribution, Daily/Monthly Trend, Completed vs Pending).
- **Manage Collection Requests:** Search, filter, approve, reject (with reason), assign active collectors, schedule pickup date/time, and update statuses.
- **Manage Users & Collectors:** Search citizens, view request history, activate/deactivate accounts, add/edit collectors with vehicle & zone info, and view collector workloads.
- **Reports:** Filter by **Today**, **This Week**, **This Month**, or **Custom Date Range** to view total requests, total collected waste (kg), waste type statistics, monthly statistics, and collector performance.

---

## Project Structure

```text
smart-waste-management/
├── frontend/
│   ├── src/
│   │   ├── components/       # ProtectedRoute, TrackingTimeline, StatCard, Modal, Badges
│   │   ├── context/          # AuthContext, ToastContext
│   │   ├── hooks/            # useAuth, useToast
│   │   ├── layouts/          # DashboardLayout (Sidebar + Topbar)
│   │   ├── pages/
│   │   │   ├── public/       # LoginPage, RegisterPage
│   │   │   ├── citizen/      # Dashboard, CreateRequest, MyRequests, TrackRequest
│   │   │   ├── collector/    # Dashboard, AssignedRequests, PickupDetails
│   │   │   ├── admin/        # Dashboard, ManageRequests, ManageUsers, ManageCollectors, Reports
│   │   │   └── shared/       # NotificationsPage, ProfilePage, RequestDetailsPage
│   │   ├── services/         # Axios instance & API services
│   │   ├── styles/           # index.css (Green/White responsive theme)
│   │   ├── utils/            # Constants & date formatters
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── .env.example
│
├── backend/
│   ├── config/               # db.js (MongoDB connection)
│   ├── controllers/          # auth, user, request, report, notification controllers
│   ├── middleware/           # authMiddleware, errorMiddleware, uploadMiddleware
│   ├── models/               # User, WasteRequest, StatusHistory, Notification
│   ├── routes/               # Express route definitions
│   ├── services/             # Notification & request helpers
│   ├── tests/                # End-to-end API integration tests
│   ├── utils/                # generateToken, generateRequestId, seed.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── README.md
└── .gitignore
```

---

## Sample Seeded Login Credentials

After running `npm run seed`, use these test accounts (all share password **`Password@123`**):

| Role | Name | Email | Password |
| :--- | :--- | :--- | :--- |
| **Admin** | Rajesh Sharma | `admin@smartwaste.com` | `Password@123` |
| **Collector 1** | Vikram Patel | `collector1@smartwaste.com` | `Password@123` |
| **Collector 2** | Suresh Nair | `collector2@smartwaste.com` | `Password@123` |
| **Citizen 1** | Ananya Verma | `ananya@example.com` | `Password@123` |
| **Citizen 2** | Rohan Kulkarni | `rohan@example.com` | `Password@123` |
| **Citizen 3** | Meera Iyer | `meera@example.com` | `Password@123` |
| **Citizen 4** | Kabir Mehta | `kabir@example.com` | `Password@123` |
| **Citizen 5** | Priya Menon | `priya@example.com` | `Password@123` |

---

## Installation & Local Setup

### Prerequisites
- **Node.js** (v18 or higher) & **npm**
- **MongoDB** (Local MongoDB Community Server OR a free **MongoDB Atlas** cloud cluster)
- **VS Code** (Recommended IDE)

### VS Code Setup Instructions
1. Open VS Code (`code smart-waste-management` or **File → Open Folder...**).
2. Recommended extensions: **ES7+ React/Redux/React-Native snippets**, **Prettier**, and **Thunder Client** (for testing APIs).
3. Open two integrated terminals in VS Code (`Ctrl + Shift + ~`):
   - **Terminal 1** for Backend
   - **Terminal 2** for Frontend

### MongoDB Atlas Setup Instructions
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and sign in / create a free account.
2. Create a free **M0 Shared Cluster**.
3. Under **Database Access**, add a database user (username + password).
4. Under **Network Access**, add `0.0.0.0/0` (for development/deployment flexibility) or your current IP.
5. Click **Connect → Drivers**, copy the connection string, and replace `<password>` with your database user's password and add the database name (`smart_waste_management`), e.g.:
   ```text
   mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/smart_waste_management?retryWrites=true&w=majority
   ```

### Environment Variables
Create `backend/.env` from `backend/.env.example`:
```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:5173
```

Create `frontend/.env` from `frontend/.env.example`:
```env
VITE_API_URL=http://localhost:5000/api
```

### Run Commands

#### Backend
```bash
cd backend
npm install
npm run seed
npm run dev
```

#### Frontend (in a second terminal)
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

#### Run Backend Automated Tests
```bash
cd backend
npm test
```

---

## REST API Documentation

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new citizen account |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT |
| `GET` | `/api/auth/me` | Private | Get currently logged-in user profile |
| `PUT` | `/api/auth/profile` | Private | Update logged-in user profile |
| `PUT` | `/api/auth/change-password` | Private | Change account password |

### Users (`/api/users`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/users` | Admin | List users/collectors (supports `role`, `search`, `isActive`) |
| `POST` | `/api/users` | Admin | Create a new collector or user |
| `GET` | `/api/users/:id` | Admin / Self | Get user details and associated requests |
| `PUT` | `/api/users/:id` | Admin / Self | Update user info or activate/deactivate account |
| `DELETE` | `/api/users/:id` | Admin | Delete user |

### Waste Requests (`/api/requests`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/requests` | Citizen / Admin | Submit a waste pickup request (supports image upload) |
| `GET` | `/api/requests/my` | Citizen | Get logged-in citizen's requests with filters |
| `GET` | `/api/requests` | Admin | Get all collection requests with search/filters |
| `GET` | `/api/requests/:id` | Owner / Assigned Collector / Admin | Get full request details & `StatusHistory` |
| `PUT` | `/api/requests/:id` | Owner (Pending) / Admin | Update request details |
| `DELETE` | `/api/requests/:id` | Admin / Owner (Pending/Cancelled) | Delete a request |
| `PUT` | `/api/requests/:id/cancel` | Citizen (Owner) / Admin | Cancel request before collection |
| `PUT` | `/api/requests/:id/approve` | Admin | Approve a pending request |
| `PUT` | `/api/requests/:id/reject` | Admin | Reject a request with remarks |
| `PUT` | `/api/requests/:id/assign` | Admin | Assign a collector (`collectorId`) |
| `PUT` | `/api/requests/:id/schedule` | Admin | Schedule pickup date and time |
| `PUT` | `/api/requests/:id/status` | Collector / Admin | Update collection status & append `StatusHistory` |

### Collector (`/api/collector`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/collector/requests` | Collector / Admin | Get assigned pickups + dashboard summary counts |

### Reports (`/api/reports`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/reports/dashboard` | Admin | KPI metrics, status distribution, collector performance |
| `GET` | `/api/reports/waste-types` | Admin | Waste category distribution & estimated weights |
| `GET` | `/api/reports/monthly` | Admin | Daily and monthly collection statistics |

### Notifications (`/api/notifications`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/notifications` | Private | Fetch user notifications & unread count |
| `PUT` | `/api/notifications/:id/read` | Private | Mark a single notification as read |
| `PUT` | `/api/notifications/read-all` | Private | Mark all notifications as read |

---

## Deployment Guide

### 1. Deploy Backend (Render / Railway)
1. Push this repository to GitHub.
2. Create a new **Web Service** on [Render](https://render.com) (or Railway) pointing to the `backend` root directory.
3. Set Build Command: `npm install` and Start Command: `npm start`.
4. Configure Environment Variables:
   - `MONGODB_URI`: Your MongoDB Atlas connection string
   - `JWT_SECRET`: A strong random secret key
   - `CLIENT_URL`: Your deployed frontend URL (e.g., `https://your-app.vercel.app`)
5. Run `npm run seed` once via Render Shell (or locally pointing `MONGODB_URI` to Atlas) to populate demo data.

### 2. Deploy Frontend (Vercel / Netlify)
1. Import the repository on [Vercel](https://vercel.com) or [Netlify](https://www.netlify.com) and set the **Root Directory** to `frontend`.
2. Build Command: `npm run build` | Output Directory: `dist`.
3. Add Environment Variable:
   - `VITE_API_URL`: `https://your-backend-service.onrender.com/api`
4. Deploy and open the live URL! (For SPA routing on Netlify/Vercel, add a rewrite rule redirecting all routes to `/index.html` if needed — a `vercel.json` or `_redirects` can be added in `frontend/`.)
