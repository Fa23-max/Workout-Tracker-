import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.main import app
from app.database import Base, get_db

# Create test database
SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base.metadata.create_all(bind=engine)


def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)


def test_signup():
    response = client.post(
        "/api/auth/signup",
        json={
            "username": "testuser",
            "email": "test@example.com",
            "password": "testpass123",
            "full_name": "Test User"
        }
    )
    assert response.status_code == 201
    data = response.json()
    assert data["username"] == "testuser"
    assert data["email"] == "test@example.com"
    assert "id" in data


def test_signup_duplicate_username():
    # First signup
    client.post(
        "/api/auth/signup",
        json={
            "username": "duplicate",
            "email": "user1@example.com",
            "password": "testpass123"
        }
    )
    
    # Try to signup with same username
    response = client.post(
        "/api/auth/signup",
        json={
            "username": "duplicate",
            "email": "user2@example.com",
            "password": "testpass123"
        }
    )
    assert response.status_code == 400
    assert "Username already registered" in response.json()["detail"]


def test_login():
    # First create a user
    client.post(
        "/api/auth/signup",
        json={
            "username": "loginuser",
            "email": "login@example.com",
            "password": "testpass123"
        }
    )
    
    # Try to login
    response = client.post(
        "/api/auth/login",
        data={
            "username": "loginuser",
            "password": "testpass123"
        }
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"


def test_login_wrong_password():
    # Create a user
    client.post(
        "/api/auth/signup",
        json={
            "username": "wrongpass",
            "email": "wrongpass@example.com",
            "password": "correctpass"
        }
    )
    
    # Try to login with wrong password
    response = client.post(
        "/api/auth/login",
        data={
            "username": "wrongpass",
            "password": "wrongpassword"
        }
    )
    assert response.status_code == 401


# Cleanup
def teardown_module(module):
    Base.metadata.drop_all(bind=engine)
