// ─── Domain Models ───────────────────────────────────────────────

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
  tenant_name: string;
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

export type DocumentStatus = 'valid' | 'expiring' | 'expired' | 'missing' | 'pending_review' | 'verified';

export interface ComplianceDocument {
  id: string;
  tenant_id: string;
  candidate_id: string;
  doc_type: string;
  reference?: string;
  issue_date?: string;
  expiry_date?: string;
  status: DocumentStatus;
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

// ─── Request / Response DTOs ─────────────────────────────────────

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
}

export interface CreateCandidateRequest {
  name: string;
  email: string;
  phone?: string;
  role_applied_for: string;
}

export interface CreateDocumentRequest {
  doc_type: string;
  reference?: string;
  issue_date?: string;
  expiry_date?: string;
  status?: DocumentStatus;
}

// ─── Demo Accounts (For login quick-fill helper) ──────────────────

export interface DemoAccount {
  email: string;
  password: string;
  role: 'admin' | 'recruiter' | 'viewer';
  tenant_name: string;
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    email: 'admin@alpha.com',
    password: 'password123',
    role: 'admin',
    tenant_name: 'Alpha Recruitment',
  },
  {
    email: 'recruiter@alpha.com',
    password: 'password123',
    role: 'recruiter',
    tenant_name: 'Alpha Recruitment',
  },
  {
    email: 'viewer@alpha.com',
    password: 'password123',
    role: 'viewer',
    tenant_name: 'Alpha Recruitment',
  },
  {
    email: 'recruiter@beta.com',
    password: 'password123',
    role: 'recruiter',
    tenant_name: 'Beta Care Services',
  },
];
