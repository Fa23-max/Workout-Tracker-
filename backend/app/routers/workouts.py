from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import and_
from typing import List
from datetime import datetime
from app.database import get_db
from app.models import User, Workout, Exercise, workout_exercises
from app.schemas import WorkoutCreate, WorkoutUpdate, WorkoutResponse, WorkoutExerciseResponse
from app.auth import get_current_user

router = APIRouter(prefix="/api/workouts", tags=["Workouts"])


def _build_workout_response(workout: Workout, db: Session) -> dict:
    """Helper function to build workout response with exercise details."""
    workout_dict = {
        "id": workout.id,
        "user_id": workout.user_id,
        "title": workout.title,
        "description": workout.description,
        "scheduled_date": workout.scheduled_date,
        "completed": workout.completed,
        "completed_at": workout.completed_at,
        "comments": workout.comments,
        "created_at": workout.created_at,
        "updated_at": workout.updated_at,
        "exercises": []
    }
    
    # Get exercise details with sets, reps, and weight
    exercise_details = db.query(
        Exercise,
        workout_exercises.c.sets,
        workout_exercises.c.repetitions,
        workout_exercises.c.weight,
        workout_exercises.c.order
    ).join(
        workout_exercises, Exercise.id == workout_exercises.c.exercise_id
    ).filter(
        workout_exercises.c.workout_id == workout.id
    ).order_by(workout_exercises.c.order).all()
    
    for exercise, sets, reps, weight, order in exercise_details:
        workout_dict["exercises"].append({
            "id": exercise.id,
            "name": exercise.name,
            "description": exercise.description,
            "category": exercise.category,
            "muscle_group": exercise.muscle_group,
            "sets": sets,
            "repetitions": reps,
            "weight": weight,
            "order": order
        })
    
    return workout_dict


@router.post("/", response_model=WorkoutResponse, status_code=status.HTTP_201_CREATED)
def create_workout(
    workout: WorkoutCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Create a new workout plan with exercises.
    """
    # Create workout
    db_workout = Workout(
        user_id=current_user.id,
        title=workout.title,
        description=workout.description,
        scheduled_date=workout.scheduled_date
    )
    db.add(db_workout)
    db.flush()
    
    # Add exercises to workout
    for exercise_detail in workout.exercises:
        exercise = db.query(Exercise).filter(Exercise.id == exercise_detail.exercise_id).first()
        if not exercise:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Exercise with id {exercise_detail.exercise_id} not found"
            )
        
        # Insert into association table
        stmt = workout_exercises.insert().values(
            workout_id=db_workout.id,
            exercise_id=exercise_detail.exercise_id,
            sets=exercise_detail.sets,
            repetitions=exercise_detail.repetitions,
            weight=exercise_detail.weight,
            order=exercise_detail.order
        )
        db.execute(stmt)
    
    db.commit()
    db.refresh(db_workout)
    
    return _build_workout_response(db_workout, db)


@router.get("/", response_model=List[WorkoutResponse])
def get_workouts(
    skip: int = 0,
    limit: int = 100,
    completed: bool = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get list of workouts for the current user, sorted by scheduled date.
    """
    query = db.query(Workout).filter(Workout.user_id == current_user.id)
    
    if completed is not None:
        query = query.filter(Workout.completed == completed)
    
    workouts = query.order_by(Workout.scheduled_date.desc().nullslast()).offset(skip).limit(limit).all()
    
    return [_build_workout_response(w, db) for w in workouts]


@router.get("/{workout_id}", response_model=WorkoutResponse)
def get_workout(
    workout_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get a specific workout by ID.
    """
    workout = db.query(Workout).filter(
        and_(Workout.id == workout_id, Workout.user_id == current_user.id)
    ).first()
    
    if not workout:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workout not found"
        )
    
    return _build_workout_response(workout, db)


@router.put("/{workout_id}", response_model=WorkoutResponse)
def update_workout(
    workout_id: int,
    workout_update: WorkoutUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Update a workout (including exercises, completion status, and comments).
    """
    workout = db.query(Workout).filter(
        and_(Workout.id == workout_id, Workout.user_id == current_user.id)
    ).first()
    
    if not workout:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workout not found"
        )
    
    # Update basic fields
    if workout_update.title is not None:
        workout.title = workout_update.title
    if workout_update.description is not None:
        workout.description = workout_update.description
    if workout_update.scheduled_date is not None:
        workout.scheduled_date = workout_update.scheduled_date
    if workout_update.comments is not None:
        workout.comments = workout_update.comments
    if workout_update.completed is not None:
        workout.completed = workout_update.completed
        if workout_update.completed and not workout.completed_at:
            workout.completed_at = datetime.utcnow()
        elif not workout_update.completed:
            workout.completed_at = None
    
    # Update exercises if provided
    if workout_update.exercises is not None:
        # Delete existing exercise associations
        db.execute(
            workout_exercises.delete().where(workout_exercises.c.workout_id == workout_id)
        )
        
        # Add new exercise associations
        for exercise_detail in workout_update.exercises:
            exercise = db.query(Exercise).filter(Exercise.id == exercise_detail.exercise_id).first()
            if not exercise:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail=f"Exercise with id {exercise_detail.exercise_id} not found"
                )
            
            stmt = workout_exercises.insert().values(
                workout_id=workout_id,
                exercise_id=exercise_detail.exercise_id,
                sets=exercise_detail.sets,
                repetitions=exercise_detail.repetitions,
                weight=exercise_detail.weight,
                order=exercise_detail.order
            )
            db.execute(stmt)
    
    workout.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(workout)
    
    return _build_workout_response(workout, db)


@router.delete("/{workout_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_workout(
    workout_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Delete a workout.
    """
    workout = db.query(Workout).filter(
        and_(Workout.id == workout_id, Workout.user_id == current_user.id)
    ).first()
    
    if not workout:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workout not found"
        )
    
    db.delete(workout)
    db.commit()
    return None
