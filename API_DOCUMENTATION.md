# Workout Tracker API Documentation

## Base URL
```
http://localhost:8000
```

## Authentication
Most endpoints require JWT authentication. Include the token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

---

## Authentication Endpoints

### Sign Up
Create a new user account.

**Endpoint:** `POST /api/auth/signup`

**Request Body:**
```json
{
  "username": "string",
  "email": "user@example.com",
  "password": "string",
  "full_name": "string" // optional
}
```

**Response:** `201 Created`
```json
{
  "id": 1,
  "username": "string",
  "email": "user@example.com",
  "full_name": "string",
  "profile_picture": null,
  "created_at": "2025-10-23T08:39:42.123456"
}
```

**Error Responses:**
- `400 Bad Request` - Username or email already exists
- `422 Unprocessable Entity` - Invalid input data

---

### Login
Authenticate and receive a JWT token.

**Endpoint:** `POST /api/auth/login`

**Request Body:** (form-data)
```
username: string
password: string
```

**Response:** `200 OK`
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

**Error Responses:**
- `401 Unauthorized` - Invalid credentials

---

## User Endpoints

### Get Current User
Get the authenticated user's profile.

**Endpoint:** `GET /api/users/me`

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "id": 1,
  "username": "string",
  "email": "user@example.com",
  "full_name": "string",
  "profile_picture": "https://example.com/avatar.jpg",
  "created_at": "2025-10-23T08:39:42.123456"
}
```

**Error Responses:**
- `401 Unauthorized` - Invalid or missing token

---

### Update User Profile
Update the authenticated user's profile information.

**Endpoint:** `PUT /api/users/me`

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "full_name": "string", // optional
  "profile_picture": "https://example.com/avatar.jpg" // optional
}
```

**Response:** `200 OK`
```json
{
  "id": 1,
  "username": "string",
  "email": "user@example.com",
  "full_name": "Updated Name",
  "profile_picture": "https://example.com/avatar.jpg",
  "created_at": "2025-10-23T08:39:42.123456"
}
```

---

### Get User by Username
Get a user's public profile by username.

**Endpoint:** `GET /api/users/{username}`

**Response:** `200 OK`
```json
{
  "id": 1,
  "username": "string",
  "email": "user@example.com",
  "full_name": "string",
  "profile_picture": "https://example.com/avatar.jpg",
  "created_at": "2025-10-23T08:39:42.123456"
}
```

**Error Responses:**
- `404 Not Found` - User not found

---

## Exercise Endpoints

### Get Exercises
Get a list of available exercises with optional filtering.

**Endpoint:** `GET /api/exercises/`

**Query Parameters:**
- `skip` (integer, default: 0) - Number of records to skip
- `limit` (integer, default: 100) - Maximum number of records to return
- `category` (string, optional) - Filter by category (strength, cardio, flexibility)
- `muscle_group` (string, optional) - Filter by muscle group (chest, back, legs, shoulders, arms, core)

**Example:**
```
GET /api/exercises/?category=strength&muscle_group=chest&limit=10
```

**Response:** `200 OK`
```json
[
  {
    "id": 1,
    "name": "Bench Press",
    "description": "Barbell bench press for chest development",
    "category": "strength",
    "muscle_group": "chest"
  },
  {
    "id": 2,
    "name": "Incline Dumbbell Press",
    "description": "Incline press targeting upper chest",
    "category": "strength",
    "muscle_group": "chest"
  }
]
```

---

### Get Exercise by ID
Get a specific exercise by its ID.

**Endpoint:** `GET /api/exercises/{exercise_id}`

**Response:** `200 OK`
```json
{
  "id": 1,
  "name": "Bench Press",
  "description": "Barbell bench press for chest development",
  "category": "strength",
  "muscle_group": "chest"
}
```

**Error Responses:**
- `404 Not Found` - Exercise not found

---

## Workout Endpoints

### Create Workout
Create a new workout plan.

**Endpoint:** `POST /api/workouts/`

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "title": "Upper Body Day",
  "description": "Chest and back workout", // optional
  "scheduled_date": "2025-10-24T10:00:00", // optional, ISO 8601 format
  "exercises": [
    {
      "exercise_id": 1,
      "sets": 4,
      "repetitions": 8,
      "weight": 80.0, // optional
      "order": 0
    },
    {
      "exercise_id": 7,
      "sets": 3,
      "repetitions": 10,
      "weight": 60.0,
      "order": 1
    }
  ]
}
```

**Response:** `201 Created`
```json
{
  "id": 1,
  "user_id": 1,
  "title": "Upper Body Day",
  "description": "Chest and back workout",
  "scheduled_date": "2025-10-24T10:00:00",
  "completed": false,
  "completed_at": null,
  "comments": null,
  "created_at": "2025-10-23T08:39:42.123456",
  "updated_at": "2025-10-23T08:39:42.123456",
  "exercises": [
    {
      "id": 1,
      "name": "Bench Press",
      "description": "Barbell bench press for chest development",
      "category": "strength",
      "muscle_group": "chest",
      "sets": 4,
      "repetitions": 8,
      "weight": 80.0,
      "order": 0
    },
    {
      "id": 7,
      "name": "Barbell Row",
      "description": "Bent-over row for back thickness",
      "category": "strength",
      "muscle_group": "back",
      "sets": 3,
      "repetitions": 10,
      "weight": 60.0,
      "order": 1
    }
  ]
}
```

**Error Responses:**
- `401 Unauthorized` - Invalid or missing token
- `404 Not Found` - Exercise ID not found
- `422 Unprocessable Entity` - Invalid input data

---

### Get Workouts
Get a list of workouts for the authenticated user.

**Endpoint:** `GET /api/workouts/`

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `skip` (integer, default: 0) - Number of records to skip
- `limit` (integer, default: 100) - Maximum number of records to return
- `completed` (boolean, optional) - Filter by completion status

**Example:**
```
GET /api/workouts/?completed=false&limit=10
```

**Response:** `200 OK`
```json
[
  {
    "id": 1,
    "user_id": 1,
    "title": "Upper Body Day",
    "description": "Chest and back workout",
    "scheduled_date": "2025-10-24T10:00:00",
    "completed": false,
    "completed_at": null,
    "comments": null,
    "created_at": "2025-10-23T08:39:42.123456",
    "updated_at": "2025-10-23T08:39:42.123456",
    "exercises": [...]
  }
]
```

---

### Get Workout by ID
Get a specific workout by its ID.

**Endpoint:** `GET /api/workouts/{workout_id}`

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "id": 1,
  "user_id": 1,
  "title": "Upper Body Day",
  "description": "Chest and back workout",
  "scheduled_date": "2025-10-24T10:00:00",
  "completed": false,
  "completed_at": null,
  "comments": null,
  "created_at": "2025-10-23T08:39:42.123456",
  "updated_at": "2025-10-23T08:39:42.123456",
  "exercises": [...]
}
```

**Error Responses:**
- `401 Unauthorized` - Invalid or missing token
- `404 Not Found` - Workout not found or doesn't belong to user

---

### Update Workout
Update a workout's details, completion status, or exercises.

**Endpoint:** `PUT /api/workouts/{workout_id}`

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:** (all fields optional)
```json
{
  "title": "Updated Upper Body Day",
  "description": "Updated description",
  "scheduled_date": "2025-10-25T10:00:00",
  "completed": true,
  "comments": "Great workout! Felt strong today.",
  "exercises": [
    {
      "exercise_id": 1,
      "sets": 5,
      "repetitions": 8,
      "weight": 85.0,
      "order": 0
    }
  ]
}
```

**Response:** `200 OK`
```json
{
  "id": 1,
  "user_id": 1,
  "title": "Updated Upper Body Day",
  "description": "Updated description",
  "scheduled_date": "2025-10-25T10:00:00",
  "completed": true,
  "completed_at": "2025-10-23T09:00:00.123456",
  "comments": "Great workout! Felt strong today.",
  "created_at": "2025-10-23T08:39:42.123456",
  "updated_at": "2025-10-23T09:00:00.123456",
  "exercises": [...]
}
```

**Error Responses:**
- `401 Unauthorized` - Invalid or missing token
- `404 Not Found` - Workout not found or doesn't belong to user

---

### Delete Workout
Delete a workout.

**Endpoint:** `DELETE /api/workouts/{workout_id}`

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `204 No Content`

**Error Responses:**
- `401 Unauthorized` - Invalid or missing token
- `404 Not Found` - Workout not found or doesn't belong to user

---

## Reports Endpoints

### Get Progress Report
Get a comprehensive progress report with statistics and AI-powered insights.

**Endpoint:** `GET /api/reports/progress`

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `days` (integer, default: 30) - Number of days to include in the report

**Example:**
```
GET /api/reports/progress?days=90
```

**Response:** `200 OK`
```json
{
  "stats": {
    "total_workouts": 15,
    "completed_workouts": 12,
    "pending_workouts": 3,
    "total_exercises": 45,
    "most_common_category": "strength",
    "most_common_muscle_group": "chest"
  },
  "recent_workouts": [
    {
      "id": 15,
      "user_id": 1,
      "title": "Leg Day",
      "description": "Lower body workout",
      "scheduled_date": "2025-10-23T10:00:00",
      "completed": true,
      "completed_at": "2025-10-23T11:30:00",
      "comments": "Tough but good!",
      "created_at": "2025-10-22T08:00:00",
      "updated_at": "2025-10-23T11:30:00",
      "exercises": [...]
    }
  ],
  "ai_summary": "You've completed 12 out of 15 workouts in the past 30 days, showing excellent consistency with an 80% completion rate. Your focus has been primarily on strength training, particularly targeting your chest muscles.",
  "ai_recommendations": "1. Consider adding more variety to your routine by incorporating cardio exercises\n2. Your completion rate is excellent - maintain this consistency\n3. Try targeting other muscle groups like legs and back more frequently\n4. Schedule your workouts in advance to improve planning"
}
```

**Error Responses:**
- `401 Unauthorized` - Invalid or missing token

---

## Error Response Format

All error responses follow this format:

```json
{
  "detail": "Error message describing what went wrong"
}
```

### Common HTTP Status Codes

- `200 OK` - Request successful
- `201 Created` - Resource created successfully
- `204 No Content` - Request successful, no content to return
- `400 Bad Request` - Invalid request data
- `401 Unauthorized` - Authentication required or failed
- `404 Not Found` - Resource not found
- `422 Unprocessable Entity` - Validation error

---

## Rate Limiting

Currently, there are no rate limits. For production deployment, consider implementing rate limiting.

---

## Data Models

### Exercise Categories
- `strength` - Resistance training exercises
- `cardio` - Cardiovascular exercises
- `flexibility` - Stretching and mobility exercises

### Muscle Groups
- `chest` - Chest muscles
- `back` - Back muscles
- `legs` - Leg muscles
- `shoulders` - Shoulder muscles
- `arms` - Arm muscles (biceps, triceps)
- `core` - Core/abdominal muscles

---

## Interactive Documentation

For interactive API documentation with the ability to test endpoints:

- **Swagger UI**: http://localhost:8000/api/docs
- **ReDoc**: http://localhost:8000/api/redoc
- **OpenAPI JSON**: http://localhost:8000/api/openapi.json

---

## Example Workflows

### Complete User Journey

1. **Sign Up**
   ```
   POST /api/auth/signup
   ```

2. **Login**
   ```
   POST /api/auth/login
   → Receive JWT token
   ```

3. **Browse Exercises**
   ```
   GET /api/exercises/?category=strength
   ```

4. **Create Workout**
   ```
   POST /api/workouts/
   → Include exercises with sets/reps
   ```

5. **Complete Workout**
   ```
   PUT /api/workouts/{id}
   → Set completed: true, add comments
   ```

6. **View Progress**
   ```
   GET /api/reports/progress?days=30
   → Get stats and AI insights
   ```

### Update Profile

```
1. GET /api/users/me
2. PUT /api/users/me with updated data
```

### Manage Workouts

```
1. GET /api/workouts/ (view all)
2. POST /api/workouts/ (create new)
3. PUT /api/workouts/{id} (update)
4. DELETE /api/workouts/{id} (delete)
```

---

## Notes

- All datetime fields use ISO 8601 format
- Weights are in kilograms
- JWT tokens expire after 30 minutes (configurable)
- Users can only access their own workouts
- Exercise library is shared across all users
