<<<<<<< HEAD
# 📚 Library Management System — MERN Stack

A professional, production-ready Library Management System built with the MERN stack.

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React + Vite + React Router DOM + Axios |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Styling | Vanilla CSS (Dark Premium Theme) |

---

## 📁 Project Structure

```
Library Management System/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── controllers/
│   │   ├── bookController.js       # Book CRUD + import
│   │   ├── studentController.js    # Student CRUD
│   │   ├── issueController.js      # Issue & return books
│   │   └── dashboardController.js  # Admin & student dashboards
│   ├── models/
│   │   ├── Book.js
│   │   ├── Student.js
│   │   ├── IssueBook.js
│   │   └── Admin.js               # Placeholder for auth phase
│   ├── routes/
│   │   ├── bookRoutes.js
│   │   ├── studentRoutes.js
│   │   ├── issueRoutes.js
│   │   └── dashboardRoutes.js
│   ├── services/
│   │   └── openLibraryService.js  # Open Library API integration
│   ├── utils/
│   │   └── fineCalculator.js      # Fine rules (₹10/day after 15 days)
│   ├── middleware/
│   │   └── errorMiddleware.js
│   ├── .env
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.jsx + Navbar.css
    │   │   ├── Sidebar.jsx + Sidebar.css
    │   │   ├── Layout.jsx + Layout.css
    │   │   ├── BookCard.jsx + BookCard.css
    │   │   ├── StudentCard.jsx + StudentCard.css
    │   │   ├── Loader.jsx + Loader.css
    │   │   └── ProtectedRoute.jsx  # Placeholder for JWT phase
    │   ├── pages/
    │   │   ├── Login.jsx + Login.css     (UI only)
    │   │   ├── AdminDashboard.jsx
    │   │   ├── StudentDashboard.jsx
    │   │   ├── Books.jsx (Grid + Table view)
    │   │   ├── BookDetails.jsx
    │   │   ├── Students.jsx
    │   │   ├── IssueBook.jsx
    │   │   ├── IssuedBooks.jsx
    │   │   ├── ReturnBook.jsx
    │   │   ├── FineHistory.jsx
    │   │   └── ImportBooks.jsx
    │   ├── services/
    │   │   ├── api.js          # Axios instance
    │   │   ├── bookService.js
    │   │   ├── studentService.js
    │   │   └── issueService.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css          # Global dark theme CSS
    ├── .env
    ├── index.html
    └── vite.config.js
```

---

## ⚙️ Setup Instructions

### 1. Prerequisites
- Node.js (v18+)
- MongoDB (running locally on port 27017)

### 2. Backend Setup
```bash
cd backend
npm install
# Update .env with your MongoDB URI if needed
npm run dev
# ✅ Server runs on http://localhost:5000
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
# ✅ Frontend runs on http://localhost:3000
```

---

## 🔗 API Endpoints

### Books
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/books/import` | Import books from Open Library |
| GET | `/api/books` | Get all books (paginated) |
| GET | `/api/books/search?q=...` | Search books |
| GET | `/api/books/:id` | Get book by ID |
| POST | `/api/books` | Create a book |
| PUT | `/api/books/:id` | Update a book |
| DELETE | `/api/books/:id` | Delete a book |

### Students
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/students` | Register student |
| GET | `/api/students` | Get all students |
| GET | `/api/students/:id` | Get student by ID |
| PUT | `/api/students/:id` | Update student |
| DELETE | `/api/students/:id` | Delete student |

### Issues
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/issues` | Issue a book |
| PUT | `/api/issues/return/:id` | Return a book |
| GET | `/api/issues` | Get all issues |
| GET | `/api/issues/:id` | Get issue by ID |
| GET | `/api/issues/student/:studentId` | Get student's issues |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard/admin` | Admin dashboard stats |
| GET | `/api/dashboard/student/:studentId` | Student dashboard |

---

## 📋 Fine Rules
- **15 days** loan period per book
- **₹10 per day** per book after the due date
- Fine is automatically calculated when returning or viewing issues

---

## 🛡️ Phase 2 — Authentication (Coming Next)
- JWT tokens
- bcrypt password hashing
- Admin login/signup
- ProtectedRoute middleware
- Role-based access (Admin / Librarian / Student)
=======
# Library-Management-System
>>>>>>> 7c5a6619f2d827bfcb63c5e63ec5528b7c3d76c8
