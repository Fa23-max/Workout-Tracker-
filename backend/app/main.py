from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base
from app.routers import auth, users, exercises, workouts, reports
from app.seed_data import seed_exercises

# Create database tables
Base.metadata.create_all(bind=engine)

# Seed initial data
try:
    seed_exercises()
except Exception as e:
    print(f"Seeding error (may already be seeded): {e}")

app = FastAPI(
    title="Workout Tracker API",
    description="API for managing workouts, tracking progress, and getting AI-powered recommendations",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://frontend:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)
app.include_router(users.router)
app.include_router(exercises.router)
app.include_router(workouts.router)
app.include_router(reports.router)


@app.get("/")
def root():
    return {
        "message": "Workout Tracker API",
        "docs": "/api/docs",
        "version": "1.0.0"
    }


@app.get("/health")
def health_check():
    return {"status": "healthy"}
