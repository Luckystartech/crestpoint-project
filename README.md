# Candidate Compliance Portal — Multi-Tenant SaaS Platform

A secure, multi-tenant compliance management platform designed for healthcare recruitment agencies. This application provides real-time tracking of candidate compliance documents (e.g., Right-to-Work, Enhanced DBS, Professional Certifications), enforces role-based access control, and calculates document expiration windows with strict tenant isolation.

---

## 🏗️ Architectural Decisions & Key Patterns

### 1. Multi-Tenant Isolation (The Golden Rule)
> *One tenant must never be able to see or touch another tenant's data.*

- **JWT-Driven Scoping:** All authenticated requests extract `tenant_id` directly from validated JWT token claims (`sub`, `tenant_id`, `role`). Client-supplied tenant IDs in request bodies or query parameters are never trusted.
- **Database-Level Query Filtering:** Every query to `candidates` and `compliance_documents` applies an explicit `tenant_id == current_user.tenant_id` filter.
- **IDOR Protection:** Attempting to access an entity belonging to another tenant returns `404 Not Found` (rather than `403 Forbidden`) to prevent cross-tenant ID enumeration.
- **Tenant-Scoped Unique Constraints:** Candidate email uniqueness is enforced per-tenant (`UniqueConstraint("tenant_id", "email")`), allowing different agencies to independently register candidates with the same email.

### 2. Role-Based Access Control (RBAC)
Role restrictions are enforced on the backend via reusable dependency factories (`require_role(...)`) and reflected dynamically in the frontend UI:

| Capability | Viewer | Recruiter | Admin |
|---|:---:|:---:|:---:|
| View Dashboard & Metrics | ✅ | ✅ | ✅ |
| List & View Candidates | ✅ | ✅ | ✅ |
| View Compliance Documents | ✅ | ✅ | ✅ |
| View 30-Day Expiring Tracker | ✅ | ✅ | ✅ |
| Create / Update Candidates | ❌ | ✅ | ✅ |
| Upload & Update Documents | ❌ | ✅ | ✅ |
| Delete Candidates | ❌ | ❌ | ✅ |

### 3. 30-Day Expiring Documents Business Logic
The `/api/v1/documents/expiring` endpoint dynamically calculates all compliance documents expiring between **today** and **today + 30 days** (`expiry_date >= date.today() AND expiry_date <= date.today() + timedelta(days=30)`).
- Automatically calculates `days_remaining` dynamically.
- Excludes already expired documents (`expiry_date < today`) and non-expiring documents (`expiry_date IS NULL`).
- Enriches records with candidate context (`candidate_name`, `candidate_role`).

### 4. Clean Frontend Architecture (Repository Pattern)
The Next.js frontend strictly adheres to separation of concerns without over-engineering:
- **`app/`**: Route-level pages responsible for rendering views and handling UI states.
- **`components/`**: Reusable presentational components (Badges, StatCards, Centered Modals, Avatars).
- **`repository/`**: Single source of truth for all API calls. Pages and components never call `fetch` directly.
- **`contexts/AuthContext.tsx`**: Lightweight React Context managing JWT token lifecycle, session restoration, and role permissions.

---

## 👥 Pre-Seeded Demo Accounts

The database comes pre-seeded with two distinct agencies (*Alpha Recruitment* and *Beta Care Services*) to immediately test RBAC and verify tenant isolation:

| Tenant Agency | Email | Password | Role | Purpose / Verification Target |
|---|---|---|---|---|
| **Alpha Recruitment** | `admin@alpha.com` | `password123` | `admin` | Full administrative capabilities (candidate deletion). |
| **Alpha Recruitment** | `recruiter@alpha.com` | `password123` | `recruiter` | Candidate & document management (create/update). |
| **Alpha Recruitment** | `viewer@alpha.com` | `password123` | `viewer` | Read-only compliance auditor (no write actions). |
| **Beta Care Services** | `recruiter@beta.com` | `password123` | `recruiter` | **Proves Tenant Isolation** — completely isolated from Alpha's data. |

> [!TIP]
> The Login page features a **Quick-Select Demo Accounts Panel** allowing one-click credential auto-filling for rapid testing across roles and tenants.

---

## 📁 Repository Structure

```text
.
├── backend/                         # FastAPI Backend Application
│   ├── app/
│   │   ├── api/                     # REST Route Handlers (/auth, /candidates, /documents, /dashboard)
│   │   ├── core/                    # Core Infrastructure (config, database, security, dependencies)
│   │   ├── models/                  # SQLAlchemy 2.0 Declarative Models (Tenant, User, Candidate, Doc)
│   │   ├── schemas/                 # Pydantic v2 Request/Response Validation Schemas
│   │   └── seeds/                   # Deterministic Seed Script with Dynamic Date Offsets
│   ├── alembic/                     # Database Migrations
│   ├── tests/                       # Pytest Test Suite (Auth, Isolation, Expiry Logic, CRUD)
│   └── requirements.txt             # Python Dependencies
├── frontend/                        # Next.js 16 (App Router) Frontend
│   ├── app/                         # App Router Pages (login, dashboard, candidates, expiring)
│   ├── components/                  # Reusable UI & Domain Components
│   ├── contexts/                    # Auth & Session Context
│   ├── repository/                  # API Clients & Domain Repositories (Fetch Wrapper)
│   └── types/                       # TypeScript Domain & DTO Definitions
├── designs/                         # High-Fidelity UI Design Mockups (Google Stitch)
└── docker-compose.yml               # Local PostgreSQL Service Definition
```

---

## 🚀 Quickstart & Setup Guide

### Prerequisites
- **Python 3.11+**
- **Node.js 18+** and `npm`
- **Docker** (Optional, for PostgreSQL)

---

### Step 1: Start Database (Optional)
You can run PostgreSQL via Docker, or let the backend run with its configured PostgreSQL/SQLite fallback:

```bash
docker compose up -d
```

---

### Step 2: Backend Setup & Seed

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create and activate a Python virtual environment:
   ```bash
   python3 -m venv .venv
   source .venv/bin/activate  # On Windows: .venv\Scripts\activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Populate demo tenants, users, candidates, and compliance documents:
   ```bash
   python -m app.seeds.seed
   ```

5. Start the FastAPI development server:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```

- **API Base:** `http://localhost:8000/api/v1`
- **Interactive Swagger Docs:** `http://localhost:8000/docs`
- **Health Check:** `http://localhost:8000/health`

---

### Step 3: Frontend Setup

1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the Next.js development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🧪 Automated Testing Suite

The backend includes a comprehensive automated test suite powered by `pytest` and `httpx`. Tests execute against an isolated in-memory SQLite database (`tests/conftest.py`) requiring no external database services:

```bash
cd backend
pytest -v
```

### Test Coverage Highlights:
- **`tests/test_expiry_logic.py`:** Unit tests verifying the 30-day window:
  - Asserts documents expiring in 1–30 days are included with accurate `days_remaining`.
  - Asserts past-expired documents (< today) are excluded from expiring soon.
  - Asserts documents expiring in > 30 days are excluded.
  - Asserts dateless documents are excluded.
- **`tests/test_tenant_isolation.py`:** Boundary tests proving isolation:
  - Tenant A cannot list Tenant B candidates or documents.
  - Querying Tenant B IDs directly returns `404 Not Found`.
  - Same candidate email can exist independently in Tenant A and Tenant B.
- **`tests/test_auth.py` & `tests/test_candidates.py`:**
  - JWT token verification & credential validation.
  - RBAC enforcement (Viewers blocked with `403` from creating candidates; Admins permitted to delete).
  - Duplicate email collision rejection within the same tenant (`409 Conflict`).

---

## 🤖 AI Tools & Engineering Judgement

As encouraged by the assessment brief, AI tools and modern AI-assisted workflows were utilized throughout the project:

### 1. UI Design Generation with Google Stitch
- **Workflow:** High-fidelity UI mockups were generated using **Google Stitch** to establish a modern design system (palette, typography, layout hierarchies, stat card metrics, priority action queues).
- **Outcome:** The generated reference designs were saved in [`designs/`](designs/) and served as the design specifications for all pages.

### 2. Custom Agent Skills Architecture
- **Workflow:** Task requirements and domain rules from the take-home brief were distilled into structured **Agent Skills** (`.agents/skills/e3os-backend` and `.agents/skills/e3os-frontend`).
- **Outcome:** Provided strict contextual guardrails for AI pair-programming, guaranteeing consistent schema naming, tenant-scoping invariants, and architectural guidelines across development sessions.

### 3. Engineering Judgement over AI Output
- **Rejection of Over-Engineering:** Pruned unnecessary abstractions (e.g. redundant generic repository patterns, heavy DI containers, and external state management libraries) in favor of simple, idiomatic FastAPI and Next.js App Router patterns.
- **Direct Database Scoping vs In-Memory Filtering:** Refactored AI-suggested in-memory tenant filtering to enforce multi-tenant isolation directly at the SQL database layer.
- **Security & Password Hashing:** Replaced legacy `passlib` implementations with direct `bcrypt` hashing for clean compatibility with Python 3.12+ runtimes.
- **Accessible UI Component Fixes:** Replaced browser-default `<dialog>` elements (which caused top-left margin offsets under CSS resets) with a custom, accessible, viewport-centered modal overlay with backdrop blur, scroll locking, and Escape-key support.
