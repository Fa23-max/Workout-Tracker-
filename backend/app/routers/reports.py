from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func, and_
from typing import List
from datetime import datetime, timedelta
from collections import Counter
import aiohttp
from app.database import get_db
from app.models import User, Workout, Exercise, workout_exercises
from app.schemas import ProgressReport, WorkoutStats, WorkoutResponse
from app.auth import get_current_user
from app.config import settings
from app.routers.workouts import _build_workout_response

router = APIRouter(prefix="/api/reports", tags=["Reports"])


async def get_ai_insights(workout_data: dict) -> dict:
    """
    Get AI-generated summary and recommendations using OpenRouter API.
    """
    if not settings.OPENROUTER_API_KEY:
        return {
            "summary": "AI insights unavailable - API key not configured",
            "recommendations": "Please configure OpenRouter API key to get personalized recommendations"
        }
    
    # Prepare workout data for AI analysis
    prompt = f"""
Based on the following workout data, provide a brief summary and personalized recommendations:

Total Workouts: {workout_data['total_workouts']}
Completed Workouts: {workout_data['completed_workouts']}
Pending Workouts: {workout_data['pending_workouts']}
Total Exercises: {workout_data['total_exercises']}
Most Common Category: {workout_data['most_common_category']}
Most Common Muscle Group: {workout_data['most_common_muscle_group']}

Recent Workouts:
{workout_data['recent_workouts_summary']}

Please provide:
1. A brief summary of the user's workout progress (2-3 sentences)
2. Personalized recommendations for improvement (3-4 bullet points)

Format your response as JSON with keys "summary" and "recommendations".
"""

    try:
        async with aiohttp.ClientSession() as session:
            async with session.post(
                "https://openrouter.ai/api/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {settings.OPENROUTER_API_KEY}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": "meta-llama/llama-3.2-3b-instruct:free",
                    "messages": [
                        {
                            "role": "user",
                            "content": prompt
                        }
                    ]
                },
                timeout=aiohttp.ClientTimeout(total=30)
            ) as response:
                if response.status == 200:
                    data = await response.json()
                    content = data['choices'][0]['message']['content']
                    
                    # Try to parse JSON response
                    try:
                        import json
                        ai_response = json.loads(content)
                        return {
                            "summary": ai_response.get("summary", content[:500]),
                            "recommendations": ai_response.get("recommendations", "See summary for details")
                        }
                    except:
                        # If not JSON, split the content
                        parts = content.split("recommendations", 1)
                        return {
                            "summary": parts[0].strip()[:500],
                            "recommendations": parts[1].strip()[:500] if len(parts) > 1 else "Continue your great work!"
                        }
                else:
                    return {
                        "summary": "AI analysis temporarily unavailable",
                        "recommendations": "Keep up the good work with your workouts!"
                    }
    except Exception as e:
        print(f"AI API Error: {str(e)}")
        return {
            "summary": "AI analysis temporarily unavailable",
            "recommendations": "Keep up the good work with your workouts!"
        }


@router.get("/progress", response_model=ProgressReport)
async def get_progress_report(
    days: int = 30,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Generate a progress report with workout statistics and AI-powered insights.
    """
    # Calculate date range
    end_date = datetime.utcnow()
    start_date = end_date - timedelta(days=days)
    
    # Get all workouts for the user in the date range
    workouts = db.query(Workout).filter(
        and_(
            Workout.user_id == current_user.id,
            Workout.created_at >= start_date
        )
    ).all()
    
    # Calculate statistics
    total_workouts = len(workouts)
    completed_workouts = len([w for w in workouts if w.completed])
    pending_workouts = total_workouts - completed_workouts
    
    # Get exercise statistics
    exercise_ids = []
    categories = []
    muscle_groups = []
    
    for workout in workouts:
        exercise_details = db.query(
            Exercise.id,
            Exercise.category,
            Exercise.muscle_group
        ).join(
            workout_exercises, Exercise.id == workout_exercises.c.exercise_id
        ).filter(
            workout_exercises.c.workout_id == workout.id
        ).all()
        
        for ex_id, category, muscle_group in exercise_details:
            exercise_ids.append(ex_id)
            categories.append(category)
            if muscle_group:
                muscle_groups.append(muscle_group)
    
    total_exercises = len(exercise_ids)
    
    # Find most common category and muscle group
    category_counter = Counter(categories)
    muscle_group_counter = Counter(muscle_groups)
    
    most_common_category = category_counter.most_common(1)[0][0] if category_counter else None
    most_common_muscle_group = muscle_group_counter.most_common(1)[0][0] if muscle_group_counter else None
    
    # Get recent workouts (last 5)
    recent_workouts = sorted(workouts, key=lambda x: x.created_at, reverse=True)[:5]
    recent_workouts_response = [_build_workout_response(w, db) for w in recent_workouts]
    
    # Prepare data for AI
    recent_workouts_summary = "\n".join([
        f"- {w.title} ({w.scheduled_date.strftime('%Y-%m-%d') if w.scheduled_date else 'Not scheduled'}): "
        f"{'Completed' if w.completed else 'Pending'}"
        for w in recent_workouts[:5]
    ])
    
    workout_data = {
        "total_workouts": total_workouts,
        "completed_workouts": completed_workouts,
        "pending_workouts": pending_workouts,
        "total_exercises": total_exercises,
        "most_common_category": most_common_category or "N/A",
        "most_common_muscle_group": most_common_muscle_group or "N/A",
        "recent_workouts_summary": recent_workouts_summary or "No recent workouts"
    }
    
    # Get AI insights
    ai_insights = await get_ai_insights(workout_data)
    
    # Build response
    stats = WorkoutStats(
        total_workouts=total_workouts,
        completed_workouts=completed_workouts,
        pending_workouts=pending_workouts,
        total_exercises=total_exercises,
        most_common_category=most_common_category,
        most_common_muscle_group=most_common_muscle_group
    )
    
    return ProgressReport(
        stats=stats,
        recent_workouts=recent_workouts_response,
        ai_summary=ai_insights["summary"],
        ai_recommendations=ai_insights["recommendations"]
    )
