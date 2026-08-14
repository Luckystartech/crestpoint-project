# E3OS Compliance Portal — FastAPI Backend

A lightweight, robust, and secure multi-tenant FastAPI backend for the **E3OS Candidate Compliance Mini-Module**.

---

## 🏗️ Architecture & Design Decisions

### 1. Simplicity over Over-Engineering
Instead of generic repository interfaces, heavy wrappers, or external cloud SDKs, this backend follows an idiomatic FastAPI + SQLAlchemy 2.0 architecture. It emphasizes readability, maintainability, and correctness.

### 2. Multi-Tenant Isolation (The Golden Rule)
- **JWT Tenant Scoping:** Every authenticated request extracts `tenant_id` directly from the validated JWT claims. Client-supplied tenant IDs in URLs/bodies are never trusted.
- **Strict Query Filtering:** Every database query on `candidates` and `compliance_documents` strictly enforces `tenant_id == current_user.tenant_id`.
- **IDOR Protection:** Accessing an entity belonging to another tenant returns `404 Not Found` (rather than `403`) to prevent cross-tenant entity enumeration.
- **Tenant-Scoped Unique Constraints:** Candidate emails are unique within a single agency/tenant (`uq_candidates_tenant_email`), allowing distinct agencies to register candidates with the same email without collisions.

### 3. Role-Based Access Control (RBAC)
User roles are enforced via reusable dependency factories:
- **`viewer`:** Read-only access to candidates, compliance documents, expiring documents, and dashboard metrics.
- **`recruiter`:** Viewer permissions + Create/Update candidates, add compliance documents, update document status.
- **`admin`:** Full access (including candidate deletion).

### 4. 30-Day Expiring Documents Business Logic
The `/api/v1/documents/expiring` endpoint dynamically calculates documents expiring between today and today + 30 days (`expiry_date >= today AND expiry_date <= today + 30 days`), returning the days remaining along with enriched candidate context (`candidate_name`, `candidate_role`).

---

## 📁 Directory Structure

```text
backend/
├── app/
│   ├── __init__.py
│   ├── main.py                  # App factory, CORS middleware, lifespan auto-table init
│   ├── core/                    # Core Infrastructure
│   │   ├── __init__.py
│   │   ├── config.py            # Pydantic BaseSettings (DATABASE_URL, JWT, CORS)
│   │   ├── database.py          # SQLAlchemy engine, sessionmaker, Base, get_db dependency
│   │   ├── security.py          # Direct bcrypt hashing & PyJWT token signing/decoding
│   │   └── dependencies.py      # get_current_user, require_role
│   ├── models/                  # SQLAlchemy 2.0 Declarative Models
│   │   ├── __init__.py
│   │   ├── tenant.py            # Tenant entity (id, name, slug)
│   │   ├── user.py              # User entity (tenant_id FK, email, hashed_password, role)
│   │   ├── candidate.py         # Candidate entity (tenant_id FK, name, email, phone, role)
│   │   └── compliance_document.py # ComplianceDocument entity (tenant_id FK, candidate_id FK, status, dates)
│   ├── schemas/                 # Pydantic Schemas for validation & serialization
│   │   ├── __init__.py
│   │   ├── auth.py              # LoginRequest, LoginResponse, UserResponse
│   │   ├── candidate.py         # CandidateCreate, CandidateUpdate, CandidateResponse
│   │   ├── compliance_document.py # DocumentCreate, DocumentStatusUpdate, ExpiringDocumentResponse
│   │   └── dashboard.py         # DashboardStatsResponse
│   ├── api/                     # REST Route Handlers
│   │   ├── __init__.py
│   │   ├── router.py            # Aggregates routes under /api/v1
│   │   ├── auth.py              # POST /auth/login, GET /auth/me
│   │   ├── candidates.py        # GET/POST /candidates, GET/PUT/DELETE /candidates/{id}
│   │   ├── documents.py         # GET/POST /candidates/{id}/documents, GET /documents/expiring
│   │   └── dashboard.py         # GET /dashboard/stats
│   └── seeds/                   # Pre-seeded demo dataset
│       ├── __init__.py
│       └── seed.py              # Seeds 2 tenants, 4 users, candidates & expiring/valid/expired docs
├── tests/                       # Pytest automated test suite
│   ├── __init__.py
│   ├── conftest.py              # SQLite in-memory fixtures, test client, auth headers
│   ├── test_auth.py             # Auth & token validation tests
│   ├── test_candidates.py       # Candidate CRUD & RBAC tests
│   ├── test_expiry_logic.py     # 30-day expiry business logic unit tests
│   └── test_tenant_isolation.py # Tenant isolation boundary tests
├── requirements.txt             # Clean dependencies
└── README.md
```

---

## 🚀 Quickstart & Setup

### 1. Virtual Environment Setup
Ensure you activate the project's virtual environment:

```bash
cd backend
# Create virtual environment if not already created:
python3 -m venv .venv

# Activate virtual environment:
source .venv/bin/activate

# Install dependencies:
pip install -r requirements.txt
```

### 2. Seed Database
Populate the database with demo agencies, users, and compliance documents:

```bash
python -m app.seeds.seed
```

### 3. Run the Development Server
```bash
uvicorn app.main:app --reload --port 8000
```
- API Base URL: `http://localhost:8000/api/v1`
- Interactive API Docs (Swagger UI): `http://localhost:8000/docs`
- Health Check: `http://localhost:8000/health`

---

## 👥 Pre-Seeded Demo Accounts

| Tenant | Email | Password | Role | Capabilities |
|---|---|---|---|---|
| **Alpha Recruitment** | `admin@alpha.com` | `password123` | `admin` | Full access (can delete candidates) |
| **Alpha Recruitment** | `recruiter@alpha.com` | `password123` | `recruiter` | Can create/update candidates and docs |
| **Alpha Recruitment** | `viewer@alpha.com` | `password123` | `viewer` | Read-only access |
| **Beta Care Services** | `recruiter@beta.com` | `password123` | `recruiter` | Proves tenant isolation from Alpha |

---

## 🧪 Running Automated Tests

Run the full test suite with Pytest in the virtual environment:

```bash
pytest -v
```

All 16 tests cover:
- **Authentication & RBAC:** Login validation, token verification, role permissions enforcement.
- **Candidate CRUD:** Creation, validation, duplicate prevention within tenants, admin-only deletion.
- **30-Day Expiry Logic:** Validates inclusion of 1–30 day expiring documents, and exclusion of expired, 31+ day, or dateless documents.
- **Tenant Isolation:** Proves cross-tenant data leaks and unauthorized IDOR access are strictly blocked.

---

## 🤖 AI Assistant Usage

During the development of this backend, AI tooling (Google Antigravity / Gemini) was utilized to rapidly generate boilerplate schemas, write initial test scaffolding, and cross-check edge cases in date math and multi-tenant SQL queries. Engineering judgement was exercised to:
- Reject over-engineered abstractions (e.g. superfluous generic repository interfaces and custom response wrappers) in favor of standard, idiomatic FastAPI patterns.
- Ensure strict multi-tenant isolation at the database query level rather than in-memory filtering.
- Replace legacy `passlib` dependencies with direct `bcrypt` hashing for clean compatibility with modern Python 3.12+ runtimes.
