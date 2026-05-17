# TaskFlow — Full-Stack Task Management App

A clean, production-ready task management application built with React + Vite (frontend) and Node.js + Express + MongoDB (backend).

---

## 🗂️ Project Structure

```
taskflow/
├── backend/
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── userController.js
│   │   └── taskController.js
│   ├── middleware/
│   │   ├── auth.js          # JWT protect + authorize
│   │   ├── errorHandler.js  # Centralized error handling
│   │   └── upload.js        # Multer PDF upload
│   ├── models/
│   │   ├── User.js
│   │   └── Task.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── users.js
│   │   └── tasks.js
│   ├── uploads/             # PDF files stored here
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── common/
    │   │   │   ├── Badge.jsx
    │   │   │   ├── ConfirmModal.jsx
    │   │   │   └── Spinner.jsx
    │   │   └── layout/
    │   │       ├── AppLayout.jsx
    │   │       ├── Navbar.jsx
    │   │       └── Sidebar.jsx
    │   ├── hooks/
    │   │   └── useAuth.jsx   # Auth context + hook
    │   ├── pages/
    │   │   ├── auth/
    │   │   │   ├── Login.jsx
    │   │   │   └── Register.jsx
    │   │   ├── dashboard/
    │   │   │   └── Dashboard.jsx
    │   │   ├── tasks/
    │   │   │   ├── TaskList.jsx
    │   │   │   ├── TaskDetail.jsx
    │   │   │   └── TaskForm.jsx
    │   │   └── users/
    │   │       └── UserManagement.jsx
    │   ├── routes/
    │   │   └── ProtectedRoute.jsx
    │   ├── services/
    │   │   ├── api.js
    │   │   ├── authService.js
    │   │   ├── taskService.js
    │   │   └── userService.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── tailwind.config.js
```

---

## ⚙️ Prerequisites

- **Node.js** v18+ ([nodejs.org](https://nodejs.org))
- **MongoDB** running locally OR a MongoDB Atlas URI
- **npm** or **yarn**

---

## 🚀 Setup Instructions

### 1. Clone / extract the project

```bash
cd taskflow
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy and configure environment
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/taskflow
JWT_SECRET=replace_with_a_long_random_string
JWT_EXPIRE=7d
NODE_ENV=development
```

```bash
# Start backend (development with auto-reload)
npm run dev

# OR production start
npm start
```

Backend runs on: **http://localhost:5000**

---

### 3. Frontend Setup

```bash
# Open a new terminal tab
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend runs on: **http://localhost:5173**

---

## 🔑 First Admin Account

The **first user to register** automatically gets the `admin` role.  
All subsequent registrations get the `user` role.

To create an admin:
1. Open http://localhost:5173/register
2. Register the first account → automatically admin

---

## 📡 API Reference

### Auth
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Register new user |
| POST | `/api/auth/login` | Public | Login + get JWT |
| GET | `/api/auth/me` | Private | Get current user |

### Users (Admin only)
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/users` | Admin | List all users |
| POST | `/api/users` | Admin | Create user |
| PUT | `/api/users/:id` | Admin | Update user |
| DELETE | `/api/users/:id` | Admin | Delete user |

### Tasks
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/tasks` | Private | List tasks (filtered/paginated) |
| GET | `/api/tasks/:id` | Private | Get task details |
| POST | `/api/tasks` | Private | Create task (+ PDF upload) |
| PUT | `/api/tasks/:id` | Private | Update task |
| DELETE | `/api/tasks/:id` | Private | Delete task |

### Query Parameters for GET /api/tasks
| Param | Values | Description |
|-------|--------|-------------|
| `status` | todo, in-progress, review, done | Filter by status |
| `priority` | low, medium, high, urgent | Filter by priority |
| `search` | string | Search title/description |
| `sortBy` | dueDate, createdAt, priority | Sort field |
| `order` | asc, desc | Sort direction |
| `page` | number | Page number (default: 1) |
| `limit` | number | Items per page (default: 10) |

---

## 🔐 Authentication Flow

1. User registers/logs in → receives JWT token
2. Token stored in `localStorage`
3. Axios interceptor attaches `Authorization: Bearer <token>` to all requests
4. Backend `protect` middleware verifies token on protected routes
5. `authorize('admin')` middleware checks role for admin-only routes
6. On 401 response, Axios interceptor clears storage and redirects to `/login`

---

## 📎 File Upload

- Only **PDF files** accepted
- Max **3 attachments** per task
- Max **10MB** per file
- Files stored in `backend/uploads/`
- Access via: `GET /uploads/<filename>`
- On task delete, all associated files are cleaned up automatically

---

## 🎨 Features Summary

| Feature | Details |
|---------|---------|
| Authentication | JWT, bcrypt, protected routes |
| Role-based access | Admin and User roles |
| Task CRUD | Create, Read, Update, Delete |
| Task filtering | By status, priority, search |
| Task sorting | By due date, creation date |
| Pagination | Server-side, 10 per page |
| File uploads | Max 3 PDFs per task |
| Dashboard | Stats, progress bar, recent tasks |
| User management | Admin creates/edits/deletes users |
| Responsive UI | Sidebar, mobile-friendly |
| Toast notifications | Success/error feedback |
| Form validation | React Hook Form + server-side |

---

## 🛠️ Tech Stack

**Frontend:** React 18, Vite, Tailwind CSS, React Router v6, Axios, React Hook Form, React Hot Toast

**Backend:** Node.js, Express.js, Mongoose, JWT, bcryptjs, Multer, Helmet, CORS

**Database:** MongoDB

---

## 💡 Tips

- Run `npm run dev` in both `backend/` and `frontend/` folders simultaneously
- MongoDB must be running before starting the backend
- For MongoDB Atlas, replace `MONGO_URI` in `.env` with your Atlas connection string
- The `uploads/` folder is created automatically on first file upload
