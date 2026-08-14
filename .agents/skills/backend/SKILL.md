---
name: e3os-backend
description: >-
  Use this skill when building or modifying the E3OS Compliance Portal FastAPI backend.
  Covers the multi-tenant data model (Tenant, Candidate, ComplianceDocument),
  REST API endpoints, JWT authentication, role-based access control, tenant
  isolation, the expiring-documents business-logic endpoint, database migrations,
  seed data, and pytest-based testing. Activate for any backend work in the
  backend/ directory.
---

# E3OS Compliance Portal — FastAPI Backend

## Stack & Conventions

- **Framework:** FastAPI (Python 3.11+)
- **ORM:** SQLAlchemy 2.x (async preferred) with Alembic migrations
- **Database:** PostgreSQL (local instance, no paid services)
- **Auth:** JWT (python-jose / PyJWT) — access tokens with `tenant_id` and `role` claims
- **Validation:** Pydantic v2 schemas
- **Testing:** pytest + httpx (AsyncClient)
- **Package manager:** pip with `requirements.txt` (or Poetry/uv — keep it simple)

## Application Flows

There are **two core flows** in this application. There is NO tenant signup or user registration flow — tenants and users are pre-seeded.

### Flow 1: Agency User Login (Role-Based)
1. User navigates to the login page.
2. User enters email + password (pre-seeded credentials).
3. Backend validates credentials against the `users` table.
4. Backend returns a JWT containing `sub` (user_id), `tenant_id`, `role`, and `exp`.
5. Frontend stores the JWT and decodes it to determine the user's tenant and permissions.
6. The UI adapts based on role — viewers see read-only views, recruiters see action buttons.

### Flow 2: Role-Gated Candidate & Document Management
Once logged in, users perform actions gated by their role:

| Action | Viewer | Recruiter | Admin |
|--------|--------|-----------|-------|
| View dashboard stats | ✅ | ✅ | ✅ |
| List candidates | ✅ | ✅ | ✅ |
| View candidate profile | ✅ | ✅ | ✅ |
| View compliance documents | ✅ | ✅ | ✅ |
| View expiring documents | ✅ | ✅ | ✅ |
| **Add candidate** | ❌ | ✅ | ✅ |
| **Update candidate** | ❌ | ✅ | ✅ |
| **Add compliance document** | ❌ | ✅ | ✅ |
| **Update document status** | ❌ | ✅ | ✅ |
| **Delete candidate** | ❌ | ❌ | ✅ |

**Key constraint:** All data is tenant-scoped. A user from Tenant A can never see or modify Tenant B's candidates or documents, regardless of role.

## Project Structure

```text
backend/
├── app/
│   ├── __init__.py
│   ├── main.py                 # FastAPI app factory, CORS, lifespan
│   ├── config.py               # Settings via pydantic-settings (DATABASE_URL, SECRET_KEY, etc.)
│   ├── database.py             # Engine, SessionLocal, Base
│   ├── models/                 # SQLAlchemy models
│   │   ├── __init__.py
│   │   ├── tenant.py           # Tenant model
│   │   ├── user.py             # User model (belongs to a tenant, has a role)
│   │   ├── candidate.py        # Candidate model (tenant-scoped)
│   │   └── compliance_document.py  # ComplianceDocument model (tenant-scoped)
│   ├── schemas/                # Pydantic request/response schemas
│   │   ├── __init__.py
│   │   ├── auth.py
│   │   ├── candidate.py
│   │   └── compliance_document.py
│   ├── api/                    # Route modules
│   │   ├── __init__.py
│   │   ├── router.py           # Aggregated APIRouter
│   │   ├── auth.py             # POST /auth/login (no registration — users are seeded)
│   │   ├── candidates.py       # CRUD /candidates
│   │   └── compliance_documents.py  # CRUD /candidates/{id}/documents, GET /documents/expiring
│   ├── core/                   # Cross-cutting concerns
│   │   ├── __init__.py
│   │   ├── security.py         # JWT encode/decode, password hashing (bcrypt/passlib)
│   │   ├── dependencies.py     # get_current_user, get_db, enforce_tenant, require_role
│   │   └── tenant.py           # Tenant-scoping query helpers
│   └── seeds/                  # Seed script for demo data
│       └── seed.py
├── alembic/                    # Alembic migration environment
│   ├── env.py
│   └── versions/
├── alembic.ini
├── tests/
│   ├── conftest.py             # Fixtures: test DB, test client, auth helpers
│   ├── test_candidates.py
│   ├── test_compliance_documents.py
│   ├── test_expiry_logic.py    # Unit tests for the 30-day expiry business logic
│   └── test_tenant_isolation.py  # Proves tenant A cannot see tenant B data
├── requirements.txt
└── README.md
```

## Data Model

### Tenant
| Column       | Type         | Constraints               |
|-------------|-------------|---------------------------|
| id          | UUID (PK)   | default=uuid4             |
| name        | String(255) | NOT NULL, UNIQUE          |
| slug        | String(100) | NOT NULL, UNIQUE          |
| created_at  | DateTime    | server_default=now()      |

### User
| Column     | Type         | Constraints                              |
|-----------|-------------|------------------------------------------|
| id        | UUID (PK)   | default=uuid4                            |
| tenant_id | UUID (FK)   | NOT NULL → tenants.id                    |
| email     | String(255) | NOT NULL, UNIQUE                         |
| hashed_pw | String      | NOT NULL                                 |
| role      | Enum        | 'admin', 'recruiter', 'viewer' — NOT NULL |
| created_at| DateTime    | server_default=now()                     |

### Candidate
| Column           | Type         | Constraints                 |
|-----------------|--------------|-----------------------------|
| id              | UUID (PK)    | default=uuid4               |
| tenant_id       | UUID (FK)    | NOT NULL → tenants.id, INDEX |
| name            | String(255)  | NOT NULL                    |
| email           | String(255)  | NOT NULL                    |
| phone           | String(50)   | nullable                    |
| role_applied_for| String(255)  | NOT NULL                    |
| created_at      | DateTime     | server_default=now()        |
| updated_at      | DateTime     | onupdate=now()              |

**Unique constraint:** `(tenant_id, email)` — same email can exist across tenants.

### ComplianceDocument
| Column      | Type         | Constraints                               |
|------------|-------------|-------------------------------------------|
| id         | UUID (PK)   | default=uuid4                             |
| tenant_id  | UUID (FK)   | NOT NULL → tenants.id, INDEX              |
| candidate_id| UUID (FK)  | NOT NULL → candidates.id                  |
| doc_type   | String(100) | NOT NULL (e.g. RIGHT_TO_WORK, DBS_CHECK, NMC_PIN, MANDATORY_TRAINING) |
| reference  | String(100) | nullable (e.g. REF-UK-99283)              |
| issue_date | Date        | nullable                                  |
| expiry_date| Date        | nullable                                  |
| status     | Enum        | 'valid', 'expiring', 'expired', 'missing', 'pending_review', 'verified' — NOT NULL |
| created_at | DateTime    | server_default=now()                      |

## API Endpoints

All routes are prefixed with `/api/v1`. All except `/auth/*` require a valid JWT in the `Authorization: Bearer <token>` header.

### Auth
| Method | Path                | Role Required | Description                     |
|--------|--------------------|--------------|---------------------------------|
| POST   | `/auth/login`      | —            | Returns JWT access token        |

> **No registration endpoint.** Users are pre-seeded via the seed script. This keeps the scope focused on what the brief grades: tenant isolation, role enforcement, and clean API design.

### Candidates
| Method | Path                   | Role Required | Description                       |
|--------|------------------------|--------------|------------------------------------|
| GET    | `/candidates`          | any authed   | List candidates for caller's tenant |
| GET    | `/candidates/{id}`     | any authed   | Get single candidate (tenant-scoped)|
| POST   | `/candidates`          | recruiter+   | Create candidate                   |
| PUT    | `/candidates/{id}`     | recruiter+   | Update candidate                   |
| DELETE | `/candidates/{id}`     | admin        | Delete candidate                   |

### Compliance Documents
| Method | Path                                        | Role Required | Description                                   |
|--------|---------------------------------------------|--------------|-------------------------------------------------|
| GET    | `/candidates/{id}/documents`                | any authed   | List docs for a candidate (tenant-scoped)       |
| POST   | `/candidates/{id}/documents`                | recruiter+   | Add compliance document to candidate            |
| GET    | `/documents/expiring`                       | any authed   | **Business logic:** docs expiring within 30 days |

### Dashboard (optional stretch)
| Method | Path                      | Role Required | Description                           |
|--------|---------------------------|--------------|-----------------------------------------|
| GET    | `/dashboard/stats`        | any authed   | Aggregate counts for dashboard cards    |

## Tenant Isolation — CRITICAL

1. **JWT claims** must include `tenant_id` and `role`.
2. Every query dependency (`get_current_user`) extracts `tenant_id` from the token.
3. **Every database query** on tenant-scoped tables MUST filter by `tenant_id`. Build a reusable dependency or query mixin:

```python
# core/dependencies.py
async def get_tenant_scoped_query(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Returns (db, tenant_id) — use tenant_id in all WHERE clauses."""
    return db, current_user.tenant_id
```

4. **Never trust client-supplied tenant_id** in request bodies — always use the value from the JWT.
5. When fetching a candidate by ID, always add `AND tenant_id = :caller_tenant_id` to prevent IDOR.

## Business Logic: Expiring Documents

The `/documents/expiring` endpoint returns documents for the caller's tenant where:
```python
from datetime import date, timedelta

expiry_cutoff = date.today() + timedelta(days=30)
# WHERE tenant_id = :tenant_id AND expiry_date IS NOT NULL
#   AND expiry_date <= :expiry_cutoff AND expiry_date >= date.today()
```

Include the candidate name and role in the response for the frontend table.

## Authentication & Authorization

1. **Password hashing:** Use `passlib[bcrypt]` or `bcrypt` directly.
2. **JWT creation:** Include `sub` (user id), `tenant_id`, `role`, `exp` in payload.
3. **Role enforcement:** Create a `require_role(*allowed_roles)` dependency:

```python
def require_role(*roles: str):
    async def checker(current_user: User = Depends(get_current_user)):
        if current_user.role not in roles:
            raise HTTPException(403, "Insufficient permissions")
        return current_user
    return checker
```

4. Apply: `current_user: User = Depends(require_role("recruiter", "admin"))` on create/update routes.

## Error Handling

- **400** — Validation errors (Pydantic handles automatically via FastAPI)
- **401** — Missing or invalid JWT
- **403** — Role not permitted
- **404** — Resource not found (within tenant scope)
- **409** — Duplicate email within tenant
- **422** — Pydantic validation detail (FastAPI default)

## Seed Data

Create a `seeds/seed.py` script that populates the database with demo data. **This is the only way users and tenants are created** — there is no registration endpoint.

### Pre-Seeded Accounts

| Tenant | Email | Password | Role | Purpose |
|--------|-------|----------|------|---------|
| Alpha Recruitment | `admin@alpha.com` | `password123` | admin | Full access — can delete candidates |
| Alpha Recruitment | `recruiter@alpha.com` | `password123` | recruiter | Can create candidates & documents |
| Alpha Recruitment | `viewer@alpha.com` | `password123` | viewer | Read-only — proves role enforcement |
| Beta Care Services | `recruiter@beta.com` | `password123` | recruiter | **Proves tenant isolation** — cannot see Alpha's data |

### Seed Data Checklist
- 2 tenants: "Alpha Recruitment", "Beta Care Services"
- 4 users as listed above (passwords hashed with bcrypt)
- 3–5 candidates per tenant with varied roles (e.g., Senior Nurse, Care Assistant, Support Worker)
- Multiple compliance documents per candidate with:
  - ✅ Valid documents (expiry_date far in the future)
  - ⚠️ Expiring documents (expiry_date within 1–30 days from today — **use dynamic dates relative to `date.today()`**)
  - ❌ Expired documents (expiry_date in the past)
  - 🔴 Missing documents (no issue_date or expiry_date)
  - Document types: `RIGHT_TO_WORK`, `DBS_CHECK`, `NMC_PIN`, `MANDATORY_TRAINING`

> **Important:** Use dates relative to `date.today()` so the expiring-documents endpoint always returns meaningful results regardless of when the seed script is run.

Run via: `python -m app.seeds.seed`

## Testing Requirements

### Unit Tests (`test_expiry_logic.py`)
- Test that documents expiring within 30 days are returned.
- Test that expired documents (past today) are excluded.
- Test that documents with no expiry date are excluded.
- Test that documents expiring in 31+ days are excluded.

### Tenant Isolation Test (`test_tenant_isolation.py`)
- Create data for Tenant A and Tenant B.
- Authenticate as Tenant A and call `GET /candidates` — assert only Tenant A's candidates are returned.
- Authenticate as Tenant A and try `GET /candidates/{tenant_b_candidate_id}` — assert 404.
- Same for compliance documents.

### Integration Tests
- Test candidate CRUD operations.
- Test role enforcement (viewer cannot POST candidates).
- Test error responses (invalid input, duplicate email).

## CORS Configuration

Allow the Next.js frontend origin (default `http://localhost:3000`):
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

## Environment Variables

```env
DATABASE_URL=postgresql+asyncpg://postgres:postgres@localhost:5432/e3os_compliance
SECRET_KEY=your-secret-key-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
```

**Never commit `.env` files or secrets.** Add `.env` to `.gitignore`.

## Running the Backend

```bash
cd backend
pip install -r requirements.txt
# Set up the database
alembic upgrade head
# Seed demo data
python -m app.seeds.seed
# Run the server
uvicorn app.main:app --reload --port 8000
```
