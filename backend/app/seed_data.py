from sqlalchemy.orm import Session
from app.models import Exercise
from app.database import SessionLocal


def seed_exercises():
    """
    Seed the database with initial exercise data.
    """
    db = SessionLocal()
    
    # Check if exercises already exist
    existing = db.query(Exercise).first()
    if existing:
        print("Exercises already seeded")
        db.close()
        return
    
    exercises = [
        # Strength - Chest
        Exercise(name="Bench Press", description="Barbell bench press for chest development", category="strength", muscle_group="chest"),
        Exercise(name="Incline Dumbbell Press", description="Incline press targeting upper chest", category="strength", muscle_group="chest"),
        Exercise(name="Push-ups", description="Bodyweight chest exercise", category="strength", muscle_group="chest"),
        Exercise(name="Chest Fly", description="Dumbbell or cable fly for chest isolation", category="strength", muscle_group="chest"),
        
        # Strength - Back
        Exercise(name="Deadlift", description="Compound exercise for back and posterior chain", category="strength", muscle_group="back"),
        Exercise(name="Pull-ups", description="Bodyweight back exercise", category="strength", muscle_group="back"),
        Exercise(name="Barbell Row", description="Bent-over row for back thickness", category="strength", muscle_group="back"),
        Exercise(name="Lat Pulldown", description="Cable exercise for lat development", category="strength", muscle_group="back"),
        Exercise(name="Seated Cable Row", description="Cable row for mid-back", category="strength", muscle_group="back"),
        
        # Strength - Legs
        Exercise(name="Squat", description="Barbell squat for leg development", category="strength", muscle_group="legs"),
        Exercise(name="Leg Press", description="Machine exercise for quadriceps", category="strength", muscle_group="legs"),
        Exercise(name="Lunges", description="Single-leg exercise for legs and glutes", category="strength", muscle_group="legs"),
        Exercise(name="Leg Curl", description="Hamstring isolation exercise", category="strength", muscle_group="legs"),
        Exercise(name="Calf Raise", description="Calf muscle isolation", category="strength", muscle_group="legs"),
        
        # Strength - Shoulders
        Exercise(name="Overhead Press", description="Barbell or dumbbell shoulder press", category="strength", muscle_group="shoulders"),
        Exercise(name="Lateral Raise", description="Dumbbell lateral raise for side delts", category="strength", muscle_group="shoulders"),
        Exercise(name="Front Raise", description="Front delt isolation exercise", category="strength", muscle_group="shoulders"),
        Exercise(name="Rear Delt Fly", description="Rear deltoid isolation", category="strength", muscle_group="shoulders"),
        
        # Strength - Arms
        Exercise(name="Barbell Curl", description="Bicep curl with barbell", category="strength", muscle_group="arms"),
        Exercise(name="Tricep Dips", description="Bodyweight tricep exercise", category="strength", muscle_group="arms"),
        Exercise(name="Hammer Curl", description="Neutral grip bicep curl", category="strength", muscle_group="arms"),
        Exercise(name="Tricep Pushdown", description="Cable tricep extension", category="strength", muscle_group="arms"),
        
        # Strength - Core
        Exercise(name="Plank", description="Isometric core exercise", category="strength", muscle_group="core"),
        Exercise(name="Crunches", description="Abdominal crunches", category="strength", muscle_group="core"),
        Exercise(name="Russian Twist", description="Oblique exercise with rotation", category="strength", muscle_group="core"),
        Exercise(name="Leg Raises", description="Lower ab exercise", category="strength", muscle_group="core"),
        
        # Cardio
        Exercise(name="Running", description="Outdoor or treadmill running", category="cardio", muscle_group=None),
        Exercise(name="Cycling", description="Stationary or outdoor cycling", category="cardio", muscle_group=None),
        Exercise(name="Rowing", description="Rowing machine cardio", category="cardio", muscle_group=None),
        Exercise(name="Jump Rope", description="Skipping rope cardio exercise", category="cardio", muscle_group=None),
        Exercise(name="Burpees", description="Full-body cardio exercise", category="cardio", muscle_group=None),
        Exercise(name="Mountain Climbers", description="Dynamic cardio core exercise", category="cardio", muscle_group=None),
        
        # Flexibility
        Exercise(name="Yoga Flow", description="Dynamic yoga sequence", category="flexibility", muscle_group=None),
        Exercise(name="Static Stretching", description="Hold stretches for flexibility", category="flexibility", muscle_group=None),
        Exercise(name="Foam Rolling", description="Self-myofascial release", category="flexibility", muscle_group=None),
        Exercise(name="Dynamic Stretching", description="Active stretching routine", category="flexibility", muscle_group=None),
    ]
    
    db.add_all(exercises)
    db.commit()
    print(f"Seeded {len(exercises)} exercises")
    db.close()


if __name__ == "__main__":
    seed_exercises()
