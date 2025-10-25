from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text, Boolean, Table
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base


# Association table for workout and exercises (many-to-many)
workout_exercises = Table(
    'workout_exercises',
    Base.metadata,
    Column('workout_id', Integer, ForeignKey('workouts.id', ondelete='CASCADE')),
    Column('exercise_id', Integer, ForeignKey('exercises.id', ondelete='CASCADE')),
    Column('sets', Integer, nullable=False, default=3),
    Column('repetitions', Integer, nullable=False, default=10),
    Column('weight', Float, nullable=True),
    Column('order', Integer, default=0)
)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, nullable=True)
    profile_picture = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    workouts = relationship("Workout", back_populates="user", cascade="all, delete-orphan")


class Exercise(Base):
    __tablename__ = "exercises"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True, nullable=False)
    description = Column(Text, nullable=True)
    category = Column(String, nullable=False)  # cardio, strength, flexibility
    muscle_group = Column(String, nullable=True)  # chest, back, legs, etc.
    
    workouts = relationship("Workout", secondary=workout_exercises, back_populates="exercises")


class Workout(Base):
    __tablename__ = "workouts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete='CASCADE'), nullable=False)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    scheduled_date = Column(DateTime, nullable=True)
    completed = Column(Boolean, default=False)
    completed_at = Column(DateTime, nullable=True)
    comments = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    user = relationship("User", back_populates="workouts")
    exercises = relationship("Exercise", secondary=workout_exercises, back_populates="workouts")
