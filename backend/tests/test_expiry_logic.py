from datetime import date, timedelta
from app.models.candidate import Candidate
from app.models.compliance_document import ComplianceDocument


def test_documents_expiring_within_30_days_returned(
    client, db_session, alpha_recruiter_headers
):
    today = date.today()

    # Create candidate for Alpha
    candidate = Candidate(
        id="cand-test-expiry",
        tenant_id="tenant-alpha",
        name="Expiry Candidate",
        email="expiry.test@example.com",
        role_applied_for="Staff Nurse",
    )
    db_session.add(candidate)
    db_session.commit()

    # 1. Document expiring in 10 days (SHOULD BE RETURNED)
    doc_10_days = ComplianceDocument(
        id="doc-expiring-10",
        tenant_id="tenant-alpha",
        candidate_id=candidate.id,
        doc_type="RIGHT_TO_WORK",
        expiry_date=today + timedelta(days=10),
        status="expiring",
    )
    # 2. Document expiring in exactly 30 days (SHOULD BE RETURNED)
    doc_30_days = ComplianceDocument(
        id="doc-expiring-30",
        tenant_id="tenant-alpha",
        candidate_id=candidate.id,
        doc_type="DBS_CHECK",
        expiry_date=today + timedelta(days=30),
        status="expiring",
    )
    # 3. Document expiring in 31 days (SHOULD BE EXCLUDED)
    doc_31_days = ComplianceDocument(
        id="doc-expiring-31",
        tenant_id="tenant-alpha",
        candidate_id=candidate.id,
        doc_type="NMC_PIN",
        expiry_date=today + timedelta(days=31),
        status="valid",
    )
    # 4. Document already expired yesterday (SHOULD BE EXCLUDED)
    doc_expired = ComplianceDocument(
        id="doc-expired-yesterday",
        tenant_id="tenant-alpha",
        candidate_id=candidate.id,
        doc_type="MANDATORY_TRAINING",
        expiry_date=today - timedelta(days=1),
        status="expired",
    )
    # 5. Document with no expiry date (SHOULD BE EXCLUDED)
    doc_no_expiry = ComplianceDocument(
        id="doc-no-expiry",
        tenant_id="tenant-alpha",
        candidate_id=candidate.id,
        doc_type="OTHER_CERT",
        expiry_date=None,
        status="valid",
    )

    db_session.add_all([doc_10_days, doc_30_days, doc_31_days, doc_expired, doc_no_expiry])
    db_session.commit()

    response = client.get("/api/v1/documents/expiring", headers=alpha_recruiter_headers)
    assert response.status_code == 200
    data = response.json()

    returned_ids = [d["id"] for d in data]
    assert "doc-expiring-10" in returned_ids
    assert "doc-expiring-30" in returned_ids
    assert "doc-expiring-31" not in returned_ids
    assert "doc-expired-yesterday" not in returned_ids
    assert "doc-no-expiry" not in returned_ids

    # Verify candidate details and days_remaining
    item_10 = next(d for d in data if d["id"] == "doc-expiring-10")
    assert item_10["candidate_name"] == "Expiry Candidate"
    assert item_10["candidate_role"] == "Staff Nurse"
    assert item_10["days_remaining"] == 10
