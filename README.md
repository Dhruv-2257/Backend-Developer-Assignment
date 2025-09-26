# Backend Intern Assignment

A simple Node.js + Express REST API with authentication, role-based access control, PostgreSQL, and basic task management.  
Implements API versioning (`/api/v1`), input validation, and JWT-based authentication with cookies.

# Features
- User registration & login with hashed passwords
- JWT authentication (HttpOnly cookie + JSON token)
- Role-based access control (Admin vs User)
- CRUD for tasks (Users can manage their own, Admins can manage all)
- API versioning (`/api/v1/...`)
- Request validation with **express-validator**
- PostgreSQL database with schema
- Centralized error handling
- CORS enabled for frontend integration

# Tech Stack
- Node.js / Express
- PostgreSQL (with `pg` driver)
- JWT (`jsonwebtoken`)
- Bcrypt (password hashing)
- express-validator (validation)
- Helmet & CORS (security)
- Morgan (logging)

# Setup Instructions

# Clone Repository

git clone <your-repo-url>
cd Backend intern assignment/backend
npm install

# .env file
DATABASE_URL=postgres://postgres:postgres@localhost:5432/assignment_db
JWT_SECRET=supersecretkey
JWT_EXPIRES_IN=1h
PORT=3000
NODE_ENV=development

# db setup
psql -U postgres -d appdb -f db/schema.sql

# Development with auto-reload
npm run dev

# Or normal run
npm start

## API Endpoints
# Auth
POST /api/v1/auth/register → Register new user
POST /api/v1/auth/login → Login & receive token (cookie + JSON)
POST /api/v1/auth/logout → Logout (clears cookie)

# Tasks
POST /api/v1/tasks → Create task (user only)
GET /api/v1/tasks → List tasks (user: own tasks, admin: all tasks)
GET /api/v1/tasks/:id → Get single task (owner/admin)
PUT /api/v1/tasks/:id → Update task (owner/admin)
DELETE /api/v1/tasks/:id → Delete task (owner/admin)

# Role-Based Access
User → Can create, read, update, and delete their own tasks.
Admin → Can manage all tasks.

# Notes
By default, all users register as role=user.
You can promote a user to admin by manually updating the DB.

# Scalability & production-readiness notes:
- Split services: move authentication and core APIs into separate microservices (auth, tasks) for independent scaling.
- Add Redis for caching frequently-read data and for session/refresh-token storage to enable token revocation and rate limiting.
- Use a gateway/load-balancer (NGINX, AWS ALB) with multiple stateless API instances behind it; store JWT signing keys in a    secrets manager and rotate keys.
- Add monitoring and observability (Prometheus + Grafana, structured logging).
- For database scaling: use read replicas for read-heavy workloads and consider partitioning/sharding strategies for very large tables.
