def test_recruiter_can_create_candidate(client, alpha_recruiter_headers):
    payload = {
        "name": "Jane Doe",
        "email": "jane.doe@example.com",
        "phone": "+44 7700 900111",
        "role_applied_for": "Registered Nurse",
    }
    response = client.post(
        "/api/v1/candidates",
        json=payload,
        headers=alpha_recruiter_headers,
    )
    assert response.status_code == 201
    data = response.json()
    assert data["name"] == "Jane Doe"
    assert data["email"] == "jane.doe@example.com"
    assert data["tenant_id"] == "tenant-alpha"
    assert data["compliance_status"] == "action_required"


def test_viewer_cannot_create_candidate(client, alpha_viewer_headers):
    payload = {
        "name": "Unauthorized Candidate",
        "email": "unauth@example.com",
        "role_applied_for": "Care Assistant",
    }
    response = client.post(
        "/api/v1/candidates",
        json=payload,
        headers=alpha_viewer_headers,
    )
    assert response.status_code == 403
    assert "Access forbidden" in response.json()["detail"]


def test_duplicate_candidate_email_rejected_within_tenant(client, alpha_recruiter_headers):
    payload = {
        "name": "John Smith",
        "email": "john.smith@example.com",
        "role_applied_for": "Care Assistant",
    }
    res1 = client.post("/api/v1/candidates", json=payload, headers=alpha_recruiter_headers)
    assert res1.status_code == 201

    res2 = client.post("/api/v1/candidates", json=payload, headers=alpha_recruiter_headers)
    assert res2.status_code == 409
    assert "already exists in your agency" in res2.json()["detail"]


def test_recruiter_cannot_delete_candidate(client, alpha_recruiter_headers):
    # First create a candidate
    create_res = client.post(
        "/api/v1/candidates",
        json={"name": "Temp", "email": "temp@example.com", "role_applied_for": "Nurse"},
        headers=alpha_recruiter_headers,
    )
    candidate_id = create_res.json()["id"]

    # Attempt delete with recruiter headers -> 403 Forbidden
    del_res = client.delete(
        f"/api/v1/candidates/{candidate_id}",
        headers=alpha_recruiter_headers,
    )
    assert del_res.status_code == 403


def test_admin_can_delete_candidate(client, alpha_recruiter_headers, alpha_admin_headers):
    # Create a candidate
    create_res = client.post(
        "/api/v1/candidates",
        json={"name": "To Delete", "email": "delete.me@example.com", "role_applied_for": "Nurse"},
        headers=alpha_recruiter_headers,
    )
    candidate_id = create_res.json()["id"]

    # Admin deletes candidate -> 204 No Content
    del_res = client.delete(
        f"/api/v1/candidates/{candidate_id}",
        headers=alpha_admin_headers,
    )
    assert del_res.status_code == 204

    # Verify candidate is gone
    get_res = client.get(f"/api/v1/candidates/{candidate_id}", headers=alpha_admin_headers)
    assert get_res.status_code == 404
