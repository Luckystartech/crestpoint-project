from datetime import date, timedelta
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.dependencies import get_db
from app.core.security import create_access_token, get_password_hash
from app.core.database import Base
from app.main import app
from app.models.candidate import Candidate
from app.models.compliance_document import ComplianceDocument
from app.models.tenant import Tenant
from app.models.user import User

# In-memory SQLite database for fast, isolated test runs
SQLALCHEMY_DATABASE_URL = "sqlite:///:memory:"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture(scope="function")
def db_session():
    """Create a fresh, isolated database for each test function."""
    Base.metadata.create_all(bind=engine)
    session = TestingSessionLocal()

    # Seed base test data
    tenant_alpha = Tenant(id="tenant-alpha", name="Alpha Recruitment", slug="alpha-recruitment")
    tenant_beta = Tenant(id="tenant-beta", name="Beta Care Services", slug="beta-care-services")
    session.add_all([tenant_alpha, tenant_beta])
    session.commit()

    # Create users
    u_alpha_admin = User(
        id="user-alpha-admin",
        tenant_id="tenant-alpha",
        email="admin@alpha.com",
        hashed_password=get_password_hash("password123"),
        role="admin",
    )
    u_alpha_recruiter = User(
        id="user-alpha-recruiter",
        tenant_id="tenant-alpha",
        email="recruiter@alpha.com",
        hashed_password=get_password_hash("password123"),
        role="recruiter",
    )
    u_alpha_viewer = User(
        id="user-alpha-viewer",
        tenant_id="tenant-alpha",
        email="viewer@alpha.com",
        hashed_password=get_password_hash("password123"),
        role="viewer",
    )
    u_beta_recruiter = User(
        id="user-beta-recruiter",
        tenant_id="tenant-beta",
        email="recruiter@beta.com",
        hashed_password=get_password_hash("password123"),
        role="recruiter",
    )
    session.add_all([u_alpha_admin, u_alpha_recruiter, u_alpha_viewer, u_beta_recruiter])
    session.commit()

    try:
        yield session
    finally:
        session.close()
        Base.metadata.drop_all(bind=engine)


@pytest.fixture(scope="function")
def client(db_session):
    """FastAPI TestClient configured to use the test DB session."""
    def override_get_db():
        try:
            yield db_session
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


@pytest.fixture
def alpha_admin_headers():
    token = create_access_token(
        data={
            "sub": "user-alpha-admin",
            "email": "admin@alpha.com",
            "role": "admin",
            "tenant_id": "tenant-alpha",
            "tenant_name": "Alpha Recruitment",
        }
    )
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def alpha_recruiter_headers():
    token = create_access_token(
        data={
            "sub": "user-alpha-recruiter",
            "email": "recruiter@alpha.com",
            "role": "recruiter",
            "tenant_id": "tenant-alpha",
            "tenant_name": "Alpha Recruitment",
        }
    )
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def alpha_viewer_headers():
    token = create_access_token(
        data={
            "sub": "user-alpha-viewer",
            "email": "viewer@alpha.com",
            "role": "viewer",
            "tenant_id": "tenant-alpha",
            "tenant_name": "Alpha Recruitment",
        }
    )
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def beta_recruiter_headers():
    token = create_access_token(
        data={
            "sub": "user-beta-recruiter",
            "email": "recruiter@beta.com",
            "role": "recruiter",
            "tenant_id": "tenant-beta",
            "tenant_name": "Beta Care Services",
        }
    )
    return {"Authorization": f"Bearer {token}"}
