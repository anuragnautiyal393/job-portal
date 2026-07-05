# Job Portal Backend

A production-quality REST API for a Job Portal with Resume Upload, built with Node.js, Express, MongoDB, and Cloudinary.

---

## Folder Structure

```
job-portal-backend/
├── config/
│   ├── db.js                     # MongoDB connection (with Google DNS fix)
│   ├── cloudinary.js             # Cloudinary configuration
│   └── multer.js                 # Multer + Cloudinary storage setup
├── controllers/
│   ├── authController.js         # Register, login, logout, getMe
│   ├── userController.js         # Profile, photo, resume upload/delete
│   ├── jobController.js          # Full job CRUD + search + filters
│   ├── applicationController.js  # Apply, cancel, status update, applicants
│   └── savedJobController.js     # Save, remove, get saved jobs
├── middleware/
│   ├── asyncHandler.js           # Wraps async controllers
│   ├── auth.js                   # JWT protect + role authorize
│   ├── errorHandler.js           # Global error handler
│   ├── notFound.js               # 404 handler
│   └── validate.js               # express-validator result checker
├── models/
│   ├── User.js                   # User (both roles), password hashing
│   ├── Job.js                    # Job listing with text + field indexes
│   ├── Application.js            # Application with unique applicant+job index
│   └── SavedJob.js               # SavedJob with unique user+job index
├── routes/
│   ├── authRoutes.js
│   ├── userRoutes.js
│   ├── jobRoutes.js
│   ├── applicationRoutes.js
│   └── savedJobRoutes.js
├── services/
│   ├── authService.js            # Register/login business logic
│   ├── jobService.js             # Query builder, ownership check
│   └── applicationService.js    # Apply guards, count helpers
├── utils/
│   ├── AppError.js               # Custom error class
│   ├── generateToken.js          # JWT generation + cookie setter
│   ├── response.js               # Consistent JSON response helpers
│   ├── cloudinaryHelper.js       # Delete from Cloudinary
│   └── seed.js                   # Seed data for development
├── validators/
│   ├── authValidator.js          # Register/login validation rules
│   ├── jobValidator.js           # Job create/update validation rules
│   └── userValidator.js          # Profile update validation rules
├── uploads/                      # Temp folder (not used — files go to Cloudinary)
├── app.js                        # Express app (middleware + routes)
├── server.js                     # Entry point (DB + Cloudinary + listen)
├── .env.example
├── package.json
├── JobPortal.postman_collection.json
└── README.md
```

---

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
```bash
cp .env.example .env
# Fill in: MONGO_URI, JWT_SECRET, Cloudinary credentials
```

### 3. (Optional) Seed sample data
```bash
npm run seed
# Creates: 1 recruiter, 1 job seeker, 3 sample jobs
# Credentials: recruiter@techcorp.com / password123
#              anurag@example.com / password123
```

### 4. Run the server
```bash
npm run dev    # Development (nodemon)
npm start      # Production
```

---

## API Reference

**Base URL:** `http://localhost:5000/api/v1`

### Auth — `/api/v1/auth`

| Method | Endpoint      | Access  | Description            |
|--------|--------------|---------|------------------------|
| POST   | /register     | Public  | Register user          |
| POST   | /login        | Public  | Login user             |
| POST   | /logout       | Private | Clear auth cookie      |
| GET    | /me           | Private | Get current user       |

### Users — `/api/v1/users`

| Method | Endpoint          | Access          | Description          |
|--------|------------------|-----------------|----------------------|
| GET    | /profile          | Private         | Get profile          |
| PUT    | /profile          | Private         | Update profile       |
| PUT    | /profile/photo    | Private         | Upload profile photo |
| GET    | /resume           | Private         | View resume          |
| POST   | /resume           | Job Seeker      | Upload resume        |
| DELETE | /resume           | Job Seeker      | Delete resume        |

### Jobs — `/api/v1/jobs`

| Method | Endpoint              | Access     | Description           |
|--------|-----------------------|------------|-----------------------|
| GET    | /                     | Public     | Get all jobs          |
| GET    | /:id                  | Public     | Get single job        |
| POST   | /                     | Recruiter  | Create job            |
| PUT    | /:id                  | Recruiter  | Update job            |
| DELETE | /:id                  | Recruiter  | Delete job            |
| GET    | /recruiter/my-jobs    | Recruiter  | Get own jobs          |

**Job query filters:**
- `?keyword=React` — full-text search
- `?location=Bangalore` — location filter
- `?employmentType=full-time` — type filter
- `?minSalary=500000&maxSalary=2000000` — salary range
- `?sort=newest|oldest|salary_high|salary_low`
- `?page=1&limit=10` — pagination

### Applications — `/api/v1/applications`

| Method | Endpoint                    | Access     | Description               |
|--------|-----------------------------|------------|---------------------------|
| POST   | /:jobId/apply               | Job Seeker | Apply for job             |
| DELETE | /:id/cancel                 | Job Seeker | Cancel application        |
| GET    | /my-applications            | Job Seeker | View applied jobs         |
| GET    | /:jobId/applicants          | Recruiter  | View job applicants       |
| PUT    | /:id/status                 | Recruiter  | Update application status |

**Application statuses:** `pending → reviewed → shortlisted → rejected | hired`

### Saved Jobs — `/api/v1/saved-jobs`

| Method | Endpoint     | Access     | Description      |
|--------|-------------|------------|------------------|
| GET    | /            | Job Seeker | Get saved jobs   |
| POST   | /:jobId      | Job Seeker | Save a job       |
| DELETE | /:jobId      | Job Seeker | Remove saved job |

---

## Resume Upload

- **Accepted formats:** PDF, DOC, DOCX
- **Max size:** 5 MB
- **Storage:** Cloudinary (`job-portal/resumes/` folder)
- **Endpoint:** `POST /api/v1/users/resume` with `multipart/form-data`, field name: `resume`
- Resume URL is stored in MongoDB and automatically attached to job applications

---

## Authentication

Send the JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

Or rely on the `token` HttpOnly cookie (automatically set on login).

---

## Security Features

- **Helmet** — secure HTTP headers
- **CORS** — restricted to configured CLIENT_URL
- **Rate limiting** — 200 req/15min globally, 20 req/15min on auth routes
- **bcrypt** (12 rounds) — password hashing
- **HttpOnly cookies** — JWT cookie not accessible to JS
- **Role-based access** — `protect` + `authorize` middleware
- **Input validation** — express-validator on all inputs
- **No password in responses** — `select: false` + `toJSON` override

---

## Response Format

All responses follow:
```json
{
  "success": true | false,
  "message": "Human readable message",
  "data": {},
  "meta": {
    "total": 50,
    "page": 1,
    "limit": 10,
    "totalPages": 5
  }
}
```

---

## Tech Stack

| Package              | Purpose                        |
|----------------------|--------------------------------|
| express              | HTTP framework                 |
| mongoose             | MongoDB ODM                    |
| bcryptjs             | Password hashing               |
| jsonwebtoken         | JWT auth                       |
| multer               | Multipart file handling        |
| cloudinary           | Cloud file storage             |
| multer-storage-cloudinary | Multer + Cloudinary bridge |
| express-validator    | Input validation               |
| helmet               | Security headers               |
| cors                 | Cross-origin resource sharing  |
| express-rate-limit   | Rate limiting                  |
| cookie-parser        | Cookie parsing                 |
| morgan               | HTTP request logging           |
| dotenv               | Environment variables          |
