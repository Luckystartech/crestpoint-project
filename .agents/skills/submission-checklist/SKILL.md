# E3OS Take-Home — Submission Requirement Checklist

Track progress against every graded requirement from the brief. Check items off as you complete them.

---

## 1. Multi-Tenant Data Model
- [ ] `Tenant` model — id, name, slug, created_at
- [ ] `User` model — id, tenant_id (FK), email, hashed_password, role, created_at
- [ ] `Candidate` model — id, tenant_id (FK), name, email, role_applied_for, created_at
- [ ] `ComplianceDocument` model — id, tenant_id (FK), candidate_id (FK), doc_type, issue_date, expiry_date, status, created_at
- [ ] Every business table carries a `tenant_id` column
- [ ] Database migrations (Alembic) for all tables
- [ ] Seed script with demo data (2 tenants, users, candidates, documents with mixed statuses/expiry dates)

---

## 2. REST API (FastAPI)
- [ ] `POST /api/v1/auth/login` — returns JWT (login only, no registration endpoint)
- [ ] Pre-seeded demo accounts: admin@alpha.com, recruiter@alpha.com, viewer@alpha.com, recruiter@beta.com
- [ ] `GET /api/v1/candidates` — list candidates (tenant-scoped)
- [ ] `GET /api/v1/candidates/{id}` — get single candidate (tenant-scoped)
- [ ] `POST /api/v1/candidates` — create candidate (recruiter+ role)
- [ ] `GET /api/v1/candidates/{id}/documents` — list compliance documents for candidate
- [ ] `POST /api/v1/candidates/{id}/documents` — add compliance document to candidate
- [ ] Input validation with Pydantic schemas
- [ ] Sensible error responses with correct HTTP status codes (400, 401, 403, 404, 409, 422)
- [ ] API returns JSON with consistent response structure

---

## 3. Tenant Isolation — CRITICAL
- [ ] Tenant established from JWT token claims (not request body)
- [ ] All candidate queries filter by `tenant_id` from JWT
- [ ] All document queries filter by `tenant_id` from JWT
- [ ] `GET /candidates/{id}` returns 404 if candidate belongs to different tenant
- [ ] `GET /candidates/{id}/documents` scoped to caller's tenant
- [ ] Client-supplied `tenant_id` in request body is NEVER trusted
- [ ] No API endpoint can return another tenant's data

---

## 4. Authentication + Role Check
- [ ] JWT-based authentication implemented (login only — no registration flow)
- [ ] Users are pre-seeded via seed script (4 accounts across 2 tenants)
- [ ] JWT includes `sub`, `tenant_id`, `role`, `exp` claims
- [ ] Password hashing with bcrypt/passlib
- [ ] `Authorization: Bearer <token>` header required on protected routes
- [ ] 401 returned for missing/invalid tokens
- [ ] At least one role rule enforced (e.g., only recruiter/admin can create candidates)
- [ ] 403 returned when role is insufficient

---

## 5. Business-Logic Endpoint
- [ ] `GET /api/v1/documents/expiring` — returns docs expiring within 30 days
- [ ] Scoped to caller's tenant
- [ ] Excludes already-expired documents (expiry_date < today)
- [ ] Excludes documents with no expiry date
- [ ] Excludes documents expiring in 31+ days
- [ ] Response includes candidate name and role for display

---

## 6. Minimal Frontend (Next.js + TypeScript)
- [ ] Login page — email/password form, stores JWT, redirects to dashboard
- [ ] **Demo Accounts panel** on login page — shows pre-seeded credentials for easy testing
- [ ] Candidates list page — displays tenant's candidates in a table
- [ ] Add Candidate form — modal/page to create a new candidate via API
- [ ] Candidate profile page — shows candidate info + compliance documents
- [ ] Add Document form — add compliance document to a candidate
- [ ] Expiring Soon page — shows documents expiring within 30 days
- [ ] Dashboard page — overview stats + recent activity + priority queue
- [ ] API integration — all data fetched from FastAPI backend
- [ ] Auth context — JWT stored, attached to requests, logout on 401
- [ ] **Role-based UI gating:**
  - [ ] "+ Add Candidate" button hidden for viewers
  - [ ] "Add Document" button hidden for viewers
  - [ ] "Edit Profile" button hidden for viewers
  - [ ] Delete actions only visible to admins
- [ ] **Tenant display** in top bar — shows current tenant name from JWT
- [ ] UI matches design screenshots in `designs/` folder
- [ ] Status badges with correct color coding (green/amber/red)
- [ ] Responsive layout with sidebar navigation

---

## 7. Tests
- [ ] Unit test: documents expiring within 30 days ARE returned
- [ ] Unit test: documents expiring in 31+ days are NOT returned
- [ ] Unit test: expired documents (past today) are NOT returned
- [ ] Unit test: documents with no expiry date are NOT returned
- [ ] Tenant isolation test: Tenant A auth → only Tenant A candidates returned
- [ ] Tenant isolation test: Tenant A auth → Tenant B candidate ID returns 404
- [ ] Tests can be run with a single command (`pytest`)

---

## 8. README
- [ ] `README.md` exists at project root
- [ ] Setup prerequisites listed (Python, Node.js, PostgreSQL)
- [ ] Step-by-step setup instructions (backend)
- [ ] Step-by-step setup instructions (frontend)
- [ ] How to run the seed script
- [ ] How to run the dev servers
- [ ] How to run tests
- [ ] Key technical decisions documented (why FastAPI, why Next.js, auth approach, etc.)
- [ ] **"How I used AI assistants"** paragraph included
- [ ] Environment variables documented (without actual secrets)

---

## 9. Version Control / Git Hygiene
- [ ] Public GitHub repository created
- [ ] Real commit history (not a single squashed commit)
- [ ] Meaningful commit messages
- [ ] At least one Pull Request
- [ ] `.gitignore` includes: `.env`, `node_modules/`, `__pycache__/`, `.venv/`, `.next/`
- [ ] No API keys or secrets committed

---

## 10. Security Awareness
- [ ] No secrets in codebase or version control
- [ ] Passwords hashed (never stored in plain text)
- [ ] JWT secret key loaded from environment variable
- [ ] CORS configured (only allow frontend origin)
- [ ] Input validation on all endpoints
- [ ] SQL injection prevention (via ORM parameterized queries)
- [ ] No tenant data leakage across any endpoint

---

## 11. Code Quality
- [ ] Clean, readable code with consistent formatting
- [ ] Logical file/folder organization
- [ ] TypeScript strict mode (frontend)
- [ ] Type hints throughout (backend Python)
- [ ] No hardcoded values — use config/env vars
- [ ] Reusable components and utilities (not copy-paste)
- [ ] Comments on non-obvious logic

---

## Grading Priority (from brief)

> **Correctness, security, and clear thinking matter more than the number of features you complete.**

| Priority | Area | Weight |
|----------|------|--------|
| 🔴 Critical | Multi-tenant isolation (no data crosses tenants) | Highest |
| 🔴 Critical | Authentication & authorization | High |
| 🟠 High | Clean API and data model | High |
| 🟠 High | Security awareness | High |
| 🟡 Medium | Meaningful tests | Medium |
| 🟡 Medium | Code quality | Medium |
| 🟢 Good | Documentation (README) | Medium |
| 🟢 Good | Git hygiene | Medium |
| 🔵 Bonus | UI polish matching designs | Nice to have |
| 🔵 Bonus | Dashboard with stats | Nice to have |

---

## Submission Deliverables

- [ ] Public GitHub repository URL ready
- [ ] README with setup + run instructions
- [ ] "How I used AI assistants" note in README
- [ ] Submitted within 72-hour window
- [ ] E3OS name not publicly attached to the solution
