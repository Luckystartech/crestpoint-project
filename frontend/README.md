# Candidate Compliance Portal — Next.js Frontend

A modern, responsive Next.js 16 (App Router) + TypeScript frontend for the multi-tenant Candidate Compliance Portal.

---

## 🎨 Design System & Reference Mockups

The user interface was crafted following high-fidelity design specifications generated with **Google Stitch** (stored in [`designs/`](../designs/)):
- **Color Tokens:** Clean Slate & Neutral backgrounds (`#F8FAFC`, `#FFFFFF`) with warm orange accents (`#FFF3E0`, `#E65100`) for navigation and brand identity.
- **Status Indicators:** Consistent green (`valid`/`compliant`), amber (`expiring`/`action_required`), and rose (`expired`/`critical`) badges and dot alerts.
- **Micro-Interactions:** Smooth transitions, responsive tables, quick-fill demo login helper, and accessible viewport-centered modals with backdrop blur.

---

## 🏗️ Architecture & Component Hierarchy

This frontend enforces a strict separation of concerns without over-engineering:

```text
frontend/
├── app/                            # Next.js App Router Pages
│   ├── layout.tsx                  # Root layout with AuthProvider & AppShell
│   ├── page.tsx                    # Route redirect to /dashboard
│   ├── login/                      # Login page with demo accounts quick-picker
│   ├── dashboard/                  # Overview with 4 stat cards & priority action queue
│   ├── candidates/                 # Candidates list with search, filter & modal
│   │   └── [id]/                   # Candidate profile, status banner & documents table
│   └── expiring/                   # 30-day expiring document tracker & severity cards
├── components/                     # Reusable UI & Domain Components
│   ├── layout/                     # Sidebar, Topbar, AppShell
│   ├── ui/                         # StatCard, StatusBadge, Avatar, Button, Modal
│   ├── candidates/                 # CandidateRow, AddCandidateForm
│   └── documents/                  # DocumentsTable, AddDocumentForm, ExpiryWarningBanner
├── repository/                     # Single Source of Truth for API Requests
│   ├── api-client.ts               # Base fetch wrapper with auth header injection
│   ├── auth.ts                     # Login & token payload parsing
│   ├── candidates.ts               # Candidate listing, retrieval, creation, deletion
│   ├── documents.ts                # Document listing, upload, status update, expiring fetch
│   └── dashboard.ts                # Dashboard aggregate statistics
├── contexts/                       # React Context (AuthContext & Session management)
└── types/                          # TypeScript Domain & DTO interfaces
```

---

## 🚀 Quickstart & Development

### 1. Install Dependencies
```bash
cd frontend
npm install
```

### 2. Configure Environment (Optional)
The frontend defaults to connecting to the local backend at `http://localhost:8000/api/v1`. You can customize this by creating a `.env.local` file:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🧪 Build & Typecheck Verification

Verify the codebase with TypeScript type-checking and Next.js production build:

```bash
# Type check:
npx tsc --noEmit

# Production build:
npm run build
```
