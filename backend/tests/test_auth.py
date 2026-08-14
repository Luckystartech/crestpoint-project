def test_login_success(client):
    response = client.post(
        "/api/v1/auth/login",
        json={"email": "recruiter@alpha.com", "password": "password123"},
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"


def test_login_invalid_password(client):
    response = client.post(
        "/api/v1/auth/login",
        json={"email": "recruiter@alpha.com", "password": "wrongpassword"},
    )
    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid email or password"


def test_login_nonexistent_user(client):
    response = client.post(
        "/api/v1/auth/login",
        json={"email": "unknown@alpha.com", "password": "password123"},
    )
    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid email or password"


def test_get_me_authenticated(client, alpha_recruiter_headers):
    response = client.get("/api/v1/auth/me", headers=alpha_recruiter_headers)
    assert response.status_code == 200
    data = response.json()
    assert data["email"] == "recruiter@alpha.com"
    assert data["role"] == "recruiter"
    assert data["tenant_id"] == "tenant-alpha"
    assert data["tenant_name"] == "Alpha Recruitment"


def test_get_me_unauthenticated(client):
    response = client.get("/api/v1/auth/me")
    assert response.status_code == 401
