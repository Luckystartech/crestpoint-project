from datetime import date, datetime, timedelta, timezone
from app.core.security import get_password_hash
from app.core.database import Base, SessionLocal, engine
from app.models.candidate import Candidate
from app.models.compliance_document import ComplianceDocument
from app.models.tenant import Tenant
from app.models.user import User


def seed_database():
    """Seeds demo tenants, users, candidates, and compliance documents."""
    # Ensure all tables exist
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        print("🌱 Seeding database...")

        # ── 1. Create Tenants ──────────────────────────────────────────
        tenants_data = [
            {
                "id": "tenant-alpha-001",
                "name": "Alpha Recruitment",
                "slug": "alpha-recruitment",
            },
            {
                "id": "tenant-beta-002",
                "name": "Beta Care Services",
                "slug": "beta-care-services",
            },
        ]

        tenants_by_id = {}
        for t_info in tenants_data:
            tenant = db.query(Tenant).filter(Tenant.id == t_info["id"]).first()
            if not tenant:
                tenant = Tenant(
                    id=t_info["id"],
                    name=t_info["name"],
                    slug=t_info["slug"],
                )
                db.add(tenant)
                db.commit()
                db.refresh(tenant)
            tenants_by_id[t_info["id"]] = tenant

        # ── 2. Create Users (Pre-seeded demo accounts) ────────────────
        users_data = [
            {
                "id": "user-alpha-admin",
                "tenant_id": "tenant-alpha-001",
                "email": "admin@alpha.com",
                "password": "password123",
                "role": "admin",
            },
            {
                "id": "user-alpha-recruiter",
                "tenant_id": "tenant-alpha-001",
                "email": "recruiter@alpha.com",
                "password": "password123",
                "role": "recruiter",
            },
            {
                "id": "user-alpha-viewer",
                "tenant_id": "tenant-alpha-001",
                "email": "viewer@alpha.com",
                "password": "password123",
                "role": "viewer",
            },
            {
                "id": "user-beta-recruiter",
                "tenant_id": "tenant-beta-002",
                "email": "recruiter@beta.com",
                "password": "password123",
                "role": "recruiter",
            },
        ]

        for u_info in users_data:
            user = db.query(User).filter(User.email == u_info["email"]).first()
            if not user:
                user = User(
                    id=u_info["id"],
                    tenant_id=u_info["tenant_id"],
                    email=u_info["email"],
                    hashed_password=get_password_hash(u_info["password"]),
                    role=u_info["role"],
                )
                db.add(user)
        db.commit()

        # ── 3. Create Candidates & Compliance Documents ────────────────
        today = date.today()

        candidates_data = [
            # Alpha Candidates
            {
                "id": "cand-alpha-001",
                "tenant_id": "tenant-alpha-001",
                "name": "Sarah Jenkins",
                "email": "s.jenkins@example.com",
                "phone": "+44 7700 900077",
                "role_applied_for": "Senior Nurse",
                "docs": [
                    {
                        "doc_type": "RIGHT_TO_WORK",
                        "reference": "RTW-UK-88219",
                        "issue_date": today - timedelta(days=120),
                        "expiry_date": today + timedelta(days=240),
                        "status": "valid",
                    },
                    {
                        "doc_type": "DBS_CHECK",
                        "reference": "DBS-ENH-44910",
                        "issue_date": today - timedelta(days=180),
                        "expiry_date": today + timedelta(days=185),
                        "status": "valid",
                    },
                    {
                        "doc_type": "NMC_PIN",
                        "reference": "NMC-92A0144E",
                        "issue_date": today - timedelta(days=60),
                        "expiry_date": today + timedelta(days=300),
                        "status": "valid",
                    },
                    {
                        "doc_type": "MANDATORY_TRAINING",
                        "reference": "TRN-NHS-2025-01",
                        "issue_date": today - timedelta(days=30),
                        "expiry_date": today + timedelta(days=335),
                        "status": "valid",
                    },
                ],
            },
            {
                "id": "cand-alpha-002",
                "tenant_id": "tenant-alpha-001",
                "name": "Marcus Thorne",
                "email": "m.thorne@example.com",
                "phone": "+44 7700 900123",
                "role_applied_for": "Care Assistant",
                "docs": [
                    {
                        "doc_type": "RIGHT_TO_WORK",
                        "reference": "RTW-BRP-11029",
                        "issue_date": today - timedelta(days=350),
                        "expiry_date": today + timedelta(days=15),  # EXPIRING SOON
                        "status": "expiring",
                    },
                    {
                        "doc_type": "DBS_CHECK",
                        "reference": "DBS-STD-33912",
                        "issue_date": today - timedelta(days=200),
                        "expiry_date": today + timedelta(days=165),
                        "status": "valid",
                    },
                    {
                        "doc_type": "MANDATORY_TRAINING",
                        "reference": "TRN-CARE-2024-08",
                        "issue_date": today - timedelta(days=340),
                        "expiry_date": today + timedelta(days=25),  # EXPIRING SOON
                        "status": "expiring",
                    },
                ],
            },
            {
                "id": "cand-alpha-003",
                "tenant_id": "tenant-alpha-001",
                "name": "Elena Rostova",
                "email": "e.rostova@example.com",
                "phone": "+44 7700 900456",
                "role_applied_for": "Support Worker",
                "docs": [
                    {
                        "doc_type": "RIGHT_TO_WORK",
                        "reference": "RTW-EXP-001",
                        "issue_date": today - timedelta(days=400),
                        "expiry_date": today - timedelta(days=15),  # EXPIRED
                        "status": "expired",
                    },
                    {
                        "doc_type": "DBS_CHECK",
                        "reference": "DBS-EXP-002",
                        "issue_date": today - timedelta(days=420),
                        "expiry_date": today - timedelta(days=55),  # EXPIRED
                        "status": "expired",
                    },
                    {
                        "doc_type": "MANDATORY_TRAINING",
                        "reference": None,
                        "issue_date": None,
                        "expiry_date": None,  # MISSING
                        "status": "missing",
                    },
                ],
            },
            {
                "id": "cand-alpha-004",
                "tenant_id": "tenant-alpha-001",
                "name": "David Okafor",
                "email": "d.okafor@example.com",
                "phone": "+44 7700 900789",
                "role_applied_for": "Clinical Lead",
                "docs": [
                    {
                        "doc_type": "RIGHT_TO_WORK",
                        "reference": "RTW-UK-99211",
                        "issue_date": today - timedelta(days=90),
                        "expiry_date": today + timedelta(days=275),
                        "status": "valid",
                    },
                    {
                        "doc_type": "DBS_CHECK",
                        "reference": "DBS-ENH-55122",
                        "issue_date": today - timedelta(days=100),
                        "expiry_date": today + timedelta(days=265),
                        "status": "valid",
                    },
                    {
                        "doc_type": "NMC_PIN",
                        "reference": "NMC-88B9912",
                        "issue_date": today - timedelta(days=355),
                        "expiry_date": today + timedelta(days=8),  # EXPIRING SOON
                        "status": "expiring",
                    },
                ],
            },
            # Beta Candidates (For tenant isolation testing)
            {
                "id": "cand-beta-001",
                "tenant_id": "tenant-beta-002",
                "name": "James Wilson",
                "email": "j.wilson@example.com",
                "phone": "+44 7700 900333",
                "role_applied_for": "Healthcare Assistant",
                "docs": [
                    {
                        "doc_type": "RIGHT_TO_WORK",
                        "reference": "RTW-BETA-01",
                        "issue_date": today - timedelta(days=60),
                        "expiry_date": today + timedelta(days=300),
                        "status": "valid",
                    },
                    {
                        "doc_type": "DBS_CHECK",
                        "reference": "DBS-BETA-02",
                        "issue_date": today - timedelta(days=50),
                        "expiry_date": today + timedelta(days=310),
                        "status": "valid",
                    },
                ],
            },
            {
                "id": "cand-beta-002",
                "tenant_id": "tenant-beta-002",
                "name": "Amara Patel",
                "email": "a.patel@example.com",
                "phone": "+44 7700 900444",
                "role_applied_for": "Registered Nurse",
                "docs": [
                    {
                        "doc_type": "RIGHT_TO_WORK",
                        "reference": "RTW-BETA-03",
                        "issue_date": today - timedelta(days=70),
                        "expiry_date": today + timedelta(days=290),
                        "status": "valid",
                    },
                    {
                        "doc_type": "NMC_PIN",
                        "reference": "NMC-BETA-04",
                        "issue_date": today - timedelta(days=345),
                        "expiry_date": today + timedelta(days=20),  # EXPIRING SOON FOR BETA
                        "status": "expiring",
                    },
                ],
            },
        ]

        for cand_info in candidates_data:
            candidate = db.query(Candidate).filter(Candidate.id == cand_info["id"]).first()
            if not candidate:
                candidate = Candidate(
                    id=cand_info["id"],
                    tenant_id=cand_info["tenant_id"],
                    name=cand_info["name"],
                    email=cand_info["email"],
                    phone=cand_info["phone"],
                    role_applied_for=cand_info["role_applied_for"],
                )
                db.add(candidate)
                db.commit()
                db.refresh(candidate)

            for doc_info in cand_info["docs"]:
                existing_doc = (
                    db.query(ComplianceDocument)
                    .filter(
                        ComplianceDocument.candidate_id == candidate.id,
                        ComplianceDocument.doc_type == doc_info["doc_type"],
                    )
                    .first()
                )
                if not existing_doc:
                    doc = ComplianceDocument(
                        tenant_id=cand_info["tenant_id"],
                        candidate_id=candidate.id,
                        doc_type=doc_info["doc_type"],
                        reference=doc_info["reference"],
                        issue_date=doc_info["issue_date"],
                        expiry_date=doc_info["expiry_date"],
                        status=doc_info["status"],
                    )
                    db.add(doc)
        db.commit()
        print("✅ Database successfully seeded with demo accounts, candidates, and compliance documents!")

    finally:
        db.close()


if __name__ == "__main__":
    seed_database()
