import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.main import app
from app.database import Base, get_db
from app.models import Exercise

# Create test database
SQLALCHEMY_DATABASE_URL = "sqlite:///./test_workouts.db"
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


def get_auth_token():
    """Helper function to get authentication token"""
    client.post(
        "/api/auth/signup",
        json={
            "username": "workoutuser",
            "email": "workout@example.com",
            "password": "testpass123"
        }
    )
    response = client.post(
        "/api/auth/login",
        data={
            "username": "workoutuser",
            "password": "testpass123"
        }
    )
    return response.json()["access_token"]


def create_test_exercise():
    """Helper function to create a test exercise"""
    db = TestingSessionLocal()
    exercise = Exercise(
        name="Test Exercise",
        description="Test description",
        category="strength",
        muscle_group="chest"
    )
    db.add(exercise)
    db.commit()
    db.refresh(exercise)
    exercise_id = exercise.id
    db.close()
    return exercise_id


def test_create_workout():
    token = get_auth_token()
    exercise_id = create_test_exercise()
    
    response = client.post(
        "/api/workouts/",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "title": "Test Workout",
            "description": "A test workout",
            "exercises": [
                {
                    "exercise_id": exercise_id,
                    "sets": 3,
                    "repetitions": 10,
                    "weight": 50.0,
                    "order": 0
                }
            ]
        }
    )
    assert response.status_code == 201
    data = response.json()
    assert data["title"] == "Test Workout"
    assert len(data["exercises"]) == 1


def test_get_workouts():
    token = get_auth_token()
    
    response = client.get(
        "/api/workouts/",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_unauthorized_access():
    response = client.get("/api/workouts/")
    assert response.status_code == 401


# Cleanup
def teardown_module(module):
    Base.metadata.drop_all(bind=engine)
