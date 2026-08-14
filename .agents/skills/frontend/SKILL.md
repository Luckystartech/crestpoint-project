---
name: e3os-frontend
description: >-
  Use this skill when building or modifying the E3OS Compliance Portal Next.js/TypeScript
  frontend. Covers page routing, component architecture, API integration with the
  FastAPI backend, authentication flow, tenant context, the Dashboard, Candidates
  list, Candidate Profile, Expiring Soon page, and Add Candidate form. Activate
  for any frontend work in the frontend/ directory. Reference designs are in the
  designs/ folder at the project root.
---

# E3OS Compliance Portal — Next.js Frontend

## Stack & Conventions

- **Framework:** Next.js 16 (App Router) — `app/` directory at project root (no `src/`)
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS v4
- **HTTP Client:** fetch (native)
- **State:** React Context for auth/tenant — no external state libraries
- **Icons:** Lucide React
- **Font:** Inter (Google Fonts)
- **Path alias:** `@/*` maps to project root (e.g., `@/repository/auth`)

> **Keep it simple.** No clean architecture, no TanStack Query, no React Hook Form. Respect separation of concerns but don't over-abstract. This is a take-home, not an enterprise app.

## Application Flows

There are **two core flows** in this application. There is NO tenant signup or user registration flow — tenants and users are pre-seeded via the backend seed script.

### Flow 1: Agency User Login (Role-Based)
1. User navigates to `/login`.
2. User enters email + password (pre-seeded credentials — see demo accounts below).
3. Frontend POSTs to `/auth/login`, receives JWT.
4. JWT is stored in `localStorage` and decoded to extract `tenant_id`, `role`, `sub`.
5. `AuthContext` is populated — the UI adapts based on role.
6. User is redirected to `/dashboard`.

### Flow 2: Role-Gated Candidate & Document Management
Once logged in, the UI conditionally shows/hides action buttons based on the user's role:

| Action | Viewer | Recruiter | Admin |
|--------|--------|-----------|-------|
| View dashboard / candidates / docs | ✅ | ✅ | ✅ |
| **"+ Add Candidate" button visible** | ❌ | ✅ | ✅ |
| **"Add Document" button visible** | ❌ | ✅ | ✅ |
| **Edit Profile button visible** | ❌ | ✅ | ✅ |
| **Delete actions visible** | ❌ | ❌ | ✅ |

### Pre-Seeded Demo Accounts

| Tenant | Email | Password | Role |
|--------|-------|----------|------|
| Alpha Recruitment | `admin@alpha.com` | `password123` | admin |
| Alpha Recruitment | `recruiter@alpha.com` | `password123` | recruiter |
| Alpha Recruitment | `viewer@alpha.com` | `password123` | viewer |
| Beta Care Services | `recruiter@beta.com` | `password123` | recruiter |

> Display these on the Login page in a "Demo Accounts" helper panel so the assessor can quickly test different roles and tenant isolation.

## Design References

All UI designs are located in [designs/](file:///Users/Lucky/Documents/crestpoint-project/designs/).
Always reference these when building pages:

| Design File | Page | Key Elements |
|------------|------|-------------|
| [dashboard.png](file:///Users/Lucky/Documents/crestpoint-project/designs/dashboard.png) | Dashboard / Overview | 4 stat cards (Total Candidates, Compliant, Expiring Soon 30D, Expired), Recent Activity feed, Priority Action Queue table |
| [candidates.png](file:///Users/Lucky/Documents/crestpoint-project/designs/candidates.png) | Candidates List | Table with avatar initials, name, ID, contact info, role, compliance status badges, pagination, filters, search, "+ Add Candidate" button |
| [candidate-profile.png](file:///Users/Lucky/Documents/crestpoint-project/designs/candidate-profile.png) | Candidate Profile | Profile header (name, role, email, ID, compliance badge), expiry warning banner, documents table (type, reference, issue/expiry date, status badge), "Add Document" button |
| [expiring-soon.png](file:///Users/Documents/crestpoint-project/designs/expiring-soon.png) | Expiring Soon | 3 severity cards (Critical <7d, Warning 7-14d, Pending Renewal), tracker table (candidate name+role, doc type, expiry date, days remaining, action), Filter/Export buttons |

## Project Structure

```text
frontend/
├── app/                            # Next.js App Router (no src/ directory)
│   ├── layout.tsx                  # Root layout — providers, sidebar, topbar
│   ├── page.tsx                    # Redirect to /dashboard
│   ├── globals.css                 # Global styles, design tokens, Tailwind
│   ├── login/
│   │   └── page.tsx                # Login page
│   ├── dashboard/
│   │   └── page.tsx                # Dashboard overview
│   ├── candidates/
│   │   ├── page.tsx                # Candidates list
│   │   └── [id]/
│   │       └── page.tsx            # Candidate profile + documents
│   └── expiring/
│       └── page.tsx                # Expiring Soon
├── components/                     # Reusable UI components
│   ├── layout/
│   │   ├── Sidebar.tsx             # Nav sidebar — Dashboard, Candidates, Expiring Soon, Reports
│   │   ├── Topbar.tsx              # Search bar, tenant label, notifications, avatar
│   │   └── AppShell.tsx            # Combines Sidebar + Topbar + main content area
│   ├── ui/
│   │   ├── StatCard.tsx            # Reusable metric card (icon, label, value, subtitle)
│   │   ├── StatusBadge.tsx         # Compliance status badges
│   │   ├── Avatar.tsx              # Initials-based avatar with color
│   │   ├── Button.tsx              # Primary, secondary, outline variants
│   │   └── Modal.tsx               # Dialog for forms
│   ├── candidates/
│   │   ├── CandidateRow.tsx        # Table row for candidates list
│   │   ├── AddCandidateForm.tsx    # Modal form: name, email, phone, role applied for
│   │   └── CandidateProfile.tsx    # Profile view with documents
│   └── documents/
│       ├── DocumentsTable.tsx      # Documents table for candidate profile
│       ├── AddDocumentForm.tsx     # Modal form: doc type, issue date, expiry date, reference
│       └── ExpiryWarningBanner.tsx # "Action Required" banner
├── repository/                     # ALL API calls live here — single source of truth
│   ├── api-client.ts              # Base fetch wrapper with auth header injection
│   ├── auth.ts                    # login(email, password) → token
│   ├── candidates.ts             # listCandidates(), getCandidate(id), createCandidate(data)
│   ├── documents.ts              # listDocuments(candidateId), addDocument(candidateId, data)
│   └── dashboard.ts              # getDashboardStats(), getExpiringDocuments()
├── contexts/
│   └── AuthContext.tsx            # Auth state (user, token, role, tenant, login/logout)
├── types/
│   └── index.ts                   # TypeScript interfaces matching backend schemas
├── public/
├── tsconfig.json                  # Path alias: @/* → ./*
├── next.config.ts
├── postcss.config.mjs
├── eslint.config.mjs
├── package.json
└── README.md
```

### Architecture: Simple with Separation of Concerns

This project intentionally avoids over-engineering. No clean architecture layers, no abstract interfaces, no DI containers. The structure follows three rules:

1. **Pages** (`app/`) — route-level components, fetch data and render.
2. **Components** (`components/`) — reusable UI pieces, receive data via props.
3. **Repository** (`repository/`) — ALL API calls. Every function that touches the backend lives here. Pages and components import from `@/repository/*`, never call `fetch` directly.

```
  Page (app/candidates/page.tsx)
    └── calls @/repository/candidates.ts → listCandidates()
    └── renders <CandidateRow> with the returned data
```

## Design System & Tokens

Derived from the design screenshots:

### Color Palette
```css
/* Sidebar / Nav */
--sidebar-bg: #FFFFFF;
--sidebar-active: #FFF3E0; /* warm light orange for active nav item */
--sidebar-active-text: #E65100;
--sidebar-text: #64748B;

/* Status Badges */
--status-compliant: #22C55E;       /* green */
--status-compliant-bg: #F0FDF4;
--status-action-req: #F59E0B;      /* amber */
--status-action-req-bg: #FFFBEB;
--status-expired: #EF4444;         /* red */
--status-expired-bg: #FEF2F2;
--status-expiring: #F59E0B;        /* amber */
--status-expiring-bg: #FFFBEB;
--status-pending: #6B7280;         /* gray */
--status-pending-bg: #F3F4F6;
--status-verified: #22C55E;        /* green */
--status-missing: #EF4444;         /* red */
--status-missing-bg: #FEF2F2;

/* Cards */
--card-bg: #FFFFFF;
--card-border: #E5E7EB;
--card-shadow: 0 1px 3px rgba(0,0,0,0.1);

/* Backgrounds */
--page-bg: #F8FAFC;
--warning-banner-bg: #FEE2E2; /* pink/red for expiry warning */

/* Text */
--text-primary: #111827;
--text-secondary: #6B7280;
--text-muted: #9CA3AF;

/* Accents */
--accent-primary: #111827;    /* dark button bg */
--accent-danger: #EF4444;
--accent-success: #22C55E;
```

### Typography
- **Font Family:** Inter, system-ui, sans-serif
- **Page title:** 32px, font-weight 700
- **Section title:** 20px, font-weight 600
- **Table headers:** 12px, uppercase, letter-spacing 0.05em, #6B7280
- **Body text:** 14px, font-weight 400
- **Small/meta:** 12px, font-weight 400, #9CA3AF

## Page Specifications

### Login Page
- Email + password form (no registration link — users are pre-seeded)
- **Demo Accounts panel:** Display the 4 pre-seeded accounts in a styled card below the form so assessors can click to auto-fill credentials
- Stores JWT in `localStorage`
- Decodes JWT to populate `AuthContext` (tenant_id, role, user info)
- Redirects to `/dashboard` on success
- Shows error toast on invalid credentials

### Dashboard (matches `dashboard.png`)
- **4 Stat Cards** in a row:
  - Total Candidates (people icon, count, "vs last month" trend)
  - Compliant (checkmark icon, count, "of total workforce" subtitle)
  - Expiring Soon 30D (clock icon, count, "Requires immediate action")
  - Expired (warning icon, red count, "Critical non-compliance")
- **Recent Activity** panel (left): list of activity items with colored dots (green=success, red=alert, amber=warning, blue=info) and relative timestamps
- **Priority Action Queue** panel (right): table with Candidate, Document Type, Status badge, Action link

### Candidates List (matches `candidates.png`)
- **Header:** "Candidates" title + subtitle, Filters button, "+ Add Candidate" button (dark bg)
- **Role gating:** The "+ Add Candidate" button is only visible to `recruiter` and `admin` roles. Viewers see a read-only list.
- **Active Filters:** chip pills with × dismiss (e.g., "Status: Pending ×", "Role: Nurse ×")
- **Table columns:** Checkbox, Candidate Name (avatar + name + ID), Contact Info (email + phone), Role (badge), Compliance Status (status badge + detail), Actions (⋮ menu)
- **Pagination:** "Showing 1 to 3 of 45 candidates", Previous/Next buttons
- **Add Candidate Modal:** Name, Email, Phone, Role Applied For — POST to `/api/v1/candidates`

### Candidate Profile (matches `candidate-profile.png`)
- **Profile Header:** Avatar image, Name (large), compliance badge, role, email, ID, "Edit Profile" + "Add Document" buttons
- **Role gating:** "Edit Profile" and "Add Document" buttons are only visible to `recruiter` and `admin` roles.
- **Expiry Warning Banner:** Pink bg, warning icon, "Action Required: Documents Expiring Soon" with count and message
- **Documents Table:** Columns — Document Type (icon + name + reference), Issue Date, Expiry Date, Status (badge), Actions. Rows highlighted yellow for expiring items.
- **Toggle:** List view / grid view icons

### Expiring Soon (matches `expiring-soon.png`)
- **Header:** "Expiring Soon" title, subtitle, Filter + Export buttons
- **3 Severity Cards:**
  - Critical (< 7 Days) — red bg, warning icon, document count
  - Warning (7-14 Days) — white/gray bg, clock icon, document count
  - Pending Renewal — dark bg, refresh icon, in-progress count
- **Compliance Tracker Table:** Candidate Name (avatar + name + role), Document Type (icon + type), Expiry Date ↑, Days Remaining (red dot for urgent, number for others, "Pending Upload" badge), Action button (Review / Remind)
- **Pagination:** "Showing 1-10 of 46"

## API Integration — Repository Pattern

All API calls live in `repository/`. Pages and components import from `@/repository/*` and never call `fetch` directly.

### Base API Client (`repository/api-client.ts`)

```typescript
const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function apiClient<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = typeof window !== 'undefined'
    ? localStorage.getItem('access_token')
    : null;

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new ApiError(res.status, error.detail || 'Request failed');
  }
  return res.json();
}
```

### Repository Files

**`repository/auth.ts`** — login only, no registration:
```typescript
import { apiClient } from './api-client';
import { LoginResponse } from '@/types';

export async function login(email: string, password: string): Promise<LoginResponse> {
  return apiClient<LoginResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}
```

**`repository/candidates.ts`**:
```typescript
import { apiClient } from './api-client';
import { Candidate, CreateCandidateRequest } from '@/types';

export const listCandidates = () => apiClient<Candidate[]>('/candidates');
export const getCandidate = (id: string) => apiClient<Candidate>(`/candidates/${id}`);
export const createCandidate = (data: CreateCandidateRequest) =>
  apiClient<Candidate>('/candidates', { method: 'POST', body: JSON.stringify(data) });
```

**`repository/documents.ts`**:
```typescript
import { apiClient } from './api-client';
import { ComplianceDocument, CreateDocumentRequest, ExpiringDocument } from '@/types';

export const listDocuments = (candidateId: string) =>
  apiClient<ComplianceDocument[]>(`/candidates/${candidateId}/documents`);
export const addDocument = (candidateId: string, data: CreateDocumentRequest) =>
  apiClient<ComplianceDocument>(`/candidates/${candidateId}/documents`, {
    method: 'POST', body: JSON.stringify(data),
  });
export const getExpiringDocuments = () =>
  apiClient<ExpiringDocument[]>('/documents/expiring');
```

**`repository/dashboard.ts`**:
```typescript
import { apiClient } from './api-client';
import { DashboardStats } from '@/types';

export const getDashboardStats = () => apiClient<DashboardStats>('/dashboard/stats');
```

### API Endpoints to Consume

| Frontend Action | Backend Endpoint | Method |
|----------------|-----------------|--------|
| Login | `/auth/login` | POST |
| List candidates | `/candidates` | GET |
| Get candidate | `/candidates/{id}` | GET |
| Create candidate | `/candidates` | POST |
| List candidate docs | `/candidates/{id}/documents` | GET |
| Add document | `/candidates/{id}/documents` | POST |
| Expiring docs | `/documents/expiring` | GET |
| Dashboard stats | `/dashboard/stats` | GET |

### TypeScript Types (`types/index.ts`)

```typescript
export interface Tenant {
  id: string;
  name: string;
  slug: string;
}

export interface User {
  id: string;
  email: string;
  role: 'admin' | 'recruiter' | 'viewer';
  tenant_id: string;
}

export interface Candidate {
  id: string;
  tenant_id: string;
  name: string;
  email: string;
  phone?: string;
  role_applied_for: string;
  created_at: string;
  compliance_status?: 'compliant' | 'action_required' | 'expired';
  documents_count?: number;
  valid_documents_count?: number;
}

export interface ComplianceDocument {
  id: string;
  tenant_id: string;
  candidate_id: string;
  doc_type: string;
  reference?: string;
  issue_date?: string;
  expiry_date?: string;
  status: 'valid' | 'expiring' | 'expired' | 'missing' | 'pending_review' | 'verified';
  created_at: string;
}

export interface ExpiringDocument extends ComplianceDocument {
  candidate_name: string;
  candidate_role: string;
  days_remaining: number;
}

export interface DashboardStats {
  total_candidates: number;
  compliant: number;
  expiring_soon: number;
  expired: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
}
```

## Authentication Flow

1. User visits any protected route → `AuthContext` checks for stored token.
2. If no token, redirect to `/login`.
3. On login, POST `/auth/login` with email + password (pre-seeded credentials only — no registration).
4. Store returned JWT in `localStorage`.
5. Decode JWT to extract `tenant_id`, `role`, `sub`, `tenant_name` — populate `AuthContext`.
6. All subsequent API calls include `Authorization: Bearer <token>`.
7. On 401 response, clear token and redirect to `/login`.
8. **Role-based UI:** Use `AuthContext.role` to conditionally render action buttons (add/edit/delete).

## Tenant Display

The top bar includes a "Tenant Switcher" button (visible in designs). For this implementation:
- **Display the current tenant name** from the JWT claims (read-only label, not an interactive switcher).
- No multi-tenant switching needed — to test tenant isolation, the assessor logs out and logs in as a different tenant's user.
- The label proves which tenant context the user is operating in.

## Component Behavior Notes

### StatusBadge
Map status values to visual styles:
- `compliant` / `valid` / `verified` → green dot + green text + green-tinted bg
- `action_required` / `expiring` / `pending_review` → amber dot + amber text + amber-tinted bg
- `expired` / `missing` → red dot + red text + red-tinted bg

### Avatar (Initials-Based)
- Extract first letter of first and last name.
- Assign a deterministic background color based on the name hash.
- Colors from designs: light blue (#DBEAFE), light purple (#E9D5FF), light green (#D1FAE5), light yellow (#FEF3C7).

### DataTable
- Sortable columns (click header to toggle ↑↓).
- Pagination with page size of 10.
- Empty state message when no data.

## Environment Variables

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

## Running the Frontend

```bash
cd frontend
npm install
npm run dev
# Opens on http://localhost:3000
```

## Key Implementation Notes

1. **Match the designs closely** — they represent the expected UI. Use the exact layout, spacing, and color patterns shown.
2. **Responsive sidebar** — collapsible on smaller screens.
3. **Loading states** — show skeleton loaders or spinners while fetching data.
4. **Error states** — show toast notifications or inline error messages for API failures.
5. **Empty states** — "No candidates found" messaging when lists are empty.
6. **Accessibility** — semantic HTML, proper heading hierarchy, ARIA labels on interactive elements.
