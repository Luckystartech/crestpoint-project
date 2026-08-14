from datetime import date, timedelta
from app.models.candidate import Candidate
from app.models.compliance_document import ComplianceDocument


def test_tenant_isolation_candidate_list(
    client, db_session, alpha_recruiter_headers, beta_recruiter_headers
):
    # Create candidate for Alpha
    cand_alpha = Candidate(
        id="cand-alpha-secret",
        tenant_id="tenant-alpha",
        name="Alpha Candidate",
        email="alpha@test.com",
        role_applied_for="Nurse",
    )
    # Create candidate for Beta
    cand_beta = Candidate(
        id="cand-beta-secret",
        tenant_id="tenant-beta",
        name="Beta Candidate",
        email="beta@test.com",
        role_applied_for="Carer",
    )
    db_session.add_all([cand_alpha, cand_beta])
    db_session.commit()

    # Alpha recruiter lists candidates -> should only see Alpha candidate
    res_alpha = client.get("/api/v1/candidates", headers=alpha_recruiter_headers)
    assert res_alpha.status_code == 200
    alpha_ids = [c["id"] for c in res_alpha.json()]
    assert "cand-alpha-secret" in alpha_ids
    assert "cand-beta-secret" not in alpha_ids

    # Beta recruiter lists candidates -> should only see Beta candidate
    res_beta = client.get("/api/v1/candidates", headers=beta_recruiter_headers)
    assert res_beta.status_code == 200
    beta_ids = [c["id"] for c in res_beta.json()]
    assert "cand-beta-secret" in beta_ids
    assert "cand-alpha-secret" not in beta_ids


def test_tenant_isolation_candidate_get_by_id_returns_404(
    client, db_session, alpha_recruiter_headers, beta_recruiter_headers
):
    cand_beta = Candidate(
        id="cand-beta-target",
        tenant_id="tenant-beta",
        name="Beta Target",
        email="beta.target@test.com",
        role_applied_for="Carer",
    )
    db_session.add(cand_beta)
    db_session.commit()

    # Alpha recruiter attempts to fetch Beta's candidate by ID -> returns 404 (not 403)
    response = client.get("/api/v1/candidates/cand-beta-target", headers=alpha_recruiter_headers)
    assert response.status_code == 404
    assert response.json()["detail"] == "Candidate not found"


def test_tenant_isolation_document_access(
    client, db_session, alpha_recruiter_headers, beta_recruiter_headers
):
    cand_beta = Candidate(
        id="cand-beta-doc-test",
        tenant_id="tenant-beta",
        name="Beta Doc Test",
        email="beta.docs@test.com",
        role_applied_for="Support Worker",
    )
    db_session.add(cand_beta)
    db_session.commit()

    doc_beta = ComplianceDocument(
        id="doc-beta-private",
        tenant_id="tenant-beta",
        candidate_id="cand-beta-doc-test",
        doc_type="DBS_CHECK",
        status="valid",
    )
    db_session.add(doc_beta)
    db_session.commit()

    # Alpha recruiter attempts to list documents for Beta's candidate -> 404
    res_list = client.get(
        "/api/v1/candidates/cand-beta-doc-test/documents",
        headers=alpha_recruiter_headers,
    )
    assert res_list.status_code == 404

    # Alpha recruiter attempts to add a document to Beta's candidate -> 404
    res_add = client.post(
        "/api/v1/candidates/cand-beta-doc-test/documents",
        json={"doc_type": "RIGHT_TO_WORK", "status": "valid"},
        headers=alpha_recruiter_headers,
    )
    assert res_add.status_code == 404


def test_tenant_isolation_expiring_documents(
    client, db_session, alpha_recruiter_headers, beta_recruiter_headers
):
    today = date.today()

    cand_alpha = Candidate(
        id="cand-alpha-exp",
        tenant_id="tenant-alpha",
        name="Alpha Exp Candidate",
        email="alpha.exp@test.com",
        role_applied_for="Nurse",
    )
    cand_beta = Candidate(
        id="cand-beta-exp",
        tenant_id="tenant-beta",
        name="Beta Exp Candidate",
        email="beta.exp@test.com",
        role_applied_for="Carer",
    )
    db_session.add_all([cand_alpha, cand_beta])
    db_session.commit()

    doc_alpha_exp = ComplianceDocument(
        id="doc-alpha-exp-soon",
        tenant_id="tenant-alpha",
        candidate_id="cand-alpha-exp",
        doc_type="RIGHT_TO_WORK",
        expiry_date=today + timedelta(days=15),
        status="expiring",
    )
    doc_beta_exp = ComplianceDocument(
        id="doc-beta-exp-soon",
        tenant_id="tenant-beta",
        candidate_id="cand-beta-exp",
        doc_type="NMC_PIN",
        expiry_date=today + timedelta(days=20),
        status="expiring",
    )
    db_session.add_all([doc_alpha_exp, doc_beta_exp])
    db_session.commit()

    # Alpha queries expiring docs -> only Alpha doc returned
    res_alpha = client.get("/api/v1/documents/expiring", headers=alpha_recruiter_headers)
    assert res_alpha.status_code == 200
    alpha_doc_ids = [d["id"] for d in res_alpha.json()]
    assert "doc-alpha-exp-soon" in alpha_doc_ids
    assert "doc-beta-exp-soon" not in alpha_doc_ids

    # Beta queries expiring docs -> only Beta doc returned
    res_beta = client.get("/api/v1/documents/expiring", headers=beta_recruiter_headers)
    assert res_beta.status_code == 200
    beta_doc_ids = [d["id"] for d in res_beta.json()]
    assert "doc-beta-exp-soon" in beta_doc_ids
    assert "doc-alpha-exp-soon" not in beta_doc_ids


def test_same_email_allowed_across_different_tenants(
    client, alpha_recruiter_headers, beta_recruiter_headers
):
    same_email_payload = {
        "name": "Shared Email Candidate",
        "email": "candidate.common@example.com",
        "role_applied_for": "Healthcare Assistant",
    }

    # Create candidate in Alpha
    res1 = client.post("/api/v1/candidates", json=same_email_payload, headers=alpha_recruiter_headers)
    assert res1.status_code == 201

    # Create candidate with SAME email in Beta -> must succeed (tenant-scoped uniqueness)
    res2 = client.post("/api/v1/candidates", json=same_email_payload, headers=beta_recruiter_headers)
    assert res2.status_code == 201
    assert res2.json()["tenant_id"] == "tenant-beta"
