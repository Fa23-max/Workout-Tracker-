from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime


# User Schemas
class UserBase(BaseModel):
    username: str
    email: EmailStr
    full_name: Optional[str] = None


class UserCreate(UserBase):
    password: str


class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    profile_picture: Optional[str] = None


class UserResponse(UserBase):
    id: int
    profile_picture: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


# Token Schemas
class Token(BaseModel):
    access_token: str
    token_type: str


class TokenData(BaseModel):
    username: Optional[str] = None


# Exercise Schemas
class ExerciseBase(BaseModel):
    name: str
    description: Optional[str] = None
    category: str
    muscle_group: Optional[str] = None


class ExerciseCreate(ExerciseBase):
    pass


class ExerciseResponse(ExerciseBase):
    id: int

    class Config:
        from_attributes = True


# Workout Exercise Association
class WorkoutExerciseDetail(BaseModel):
    exercise_id: int
    sets: int = Field(default=3, ge=1)
    repetitions: int = Field(default=10, ge=1)
    weight: Optional[float] = Field(default=None, ge=0)
    order: int = 0


class WorkoutExerciseResponse(BaseModel):
    id: int
    name: str
    description: Optional[str]
    category: str
    muscle_group: Optional[str]
    sets: int
    repetitions: int
    weight: Optional[float]
    order: int


# Workout Schemas
class WorkoutBase(BaseModel):
    title: str
    description: Optional[str] = None
    scheduled_date: Optional[datetime] = None


class WorkoutCreate(WorkoutBase):
    exercises: List[WorkoutExerciseDetail] = []


class WorkoutUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    scheduled_date: Optional[datetime] = None
    completed: Optional[bool] = None
    comments: Optional[str] = None
    exercises: Optional[List[WorkoutExerciseDetail]] = None


class WorkoutResponse(WorkoutBase):
    id: int
    user_id: int
    completed: bool
    completed_at: Optional[datetime]
    comments: Optional[str]
    created_at: datetime
    updated_at: datetime
    exercises: List[WorkoutExerciseResponse] = []

    class Config:
        from_attributes = True


# Report Schemas
class WorkoutStats(BaseModel):
    total_workouts: int
    completed_workouts: int
    pending_workouts: int
    total_exercises: int
    most_common_category: Optional[str]
    most_common_muscle_group: Optional[str]


class ProgressReport(BaseModel):
    stats: WorkoutStats
    recent_workouts: List[WorkoutResponse]
    ai_summary: Optional[str] = None
    ai_recommendations: Optional[str] = None
