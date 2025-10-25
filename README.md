# Workout Tracker Application

A full-stack workout tracking application with React frontend, FastAPI backend, PostgreSQL database, and AI-powered insights using OpenRouter API.

## Features

### Core Functionality
- **User Authentication**: JWT-based signup, login, and secure session management
- **Workout Management**: Create, update, delete, and schedule workouts
- **Exercise Library**: Pre-seeded database with 36+ exercises across multiple categories
- **Progress Tracking**: Complete workouts and track your fitness journey
- **AI Insights**: Get personalized summaries and recommendations powered by AI

### Technical Features
- **RESTful API**: Well-documented FastAPI backend with OpenAPI specs
- **Docker Containerization**: Easy deployment with Docker Compose
- **Database**: PostgreSQL with SQLAlchemy ORM
- **Modern UI**: Beautiful React interface with responsive design
- **Security**: Password hashing, JWT tokens, and protected endpoints
- **Testing**: Unit tests for authentication and workout management

## Tech Stack

### Backend
- **FastAPI**: Modern Python web framework
- **PostgreSQL**: Relational database
- **SQLAlchemy**: ORM for database operations
- **JWT**: JSON Web Tokens for authentication
- **OpenRouter API**: AI-powered insights and recommendations
- **Pytest**: Testing framework

### Frontend
- **React 18**: Modern UI library
- **React Router**: Client-side routing
- **Axios**: HTTP client
- **Lucide React**: Beautiful icons
- **CSS3**: Custom styling with gradients and animations

### DevOps
- **Docker**: Containerization
- **Docker Compose**: Multi-container orchestration

## Project Structure

```
Workout tracker/
├── backend/
│   ├── app/
│   │   ├── routers/
│   │   │   ├── auth.py          # Authentication endpoints
│   │   │   ├── users.py         # User profile endpoints
│   │   │   ├── exercises.py     # Exercise endpoints
│   │   │   ├── workouts.py      # Workout CRUD endpoints
│   │   │   └── reports.py       # Progress reports with AI
│   │   ├── models.py            # Database models
│   │   ├── schemas.py           # Pydantic schemas
│   │   ├── auth.py              # JWT authentication
│   │   ├── database.py          # Database configuration
│   │   ├── config.py            # Settings
│   │   ├── seed_data.py         # Exercise seeder
│   │   └── main.py              # FastAPI application
│   ├── tests/
│   │   ├── test_auth.py         # Authentication tests
│   │   └── test_workouts.py     # Workout tests
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Login.js         # Login page
│   │   │   ├── Signup.js        # Signup page
│   │   │   ├── Dashboard.js     # Dashboard
│   │   │   ├── Workouts.js      # Workout management
│   │   │   ├── Reports.js       # Progress reports
│   │   │   ├── Profile.js       # User profile
│   │   │   └── Navbar.js        # Navigation
│   │   ├── App.js               # Main app component
│   │   ├── api.js               # API client
│   │   ├── index.js             # Entry point
│   │   └── index.css            # Styles
│   ├── public/
│   ├── Dockerfile
│   └── package.json
└── docker-compose.yml
```

## Getting Started

### Prerequisites
- Docker and Docker Compose installed
- Git (to clone the repository)

### Installation

1. **Clone or navigate to the project directory**
   ```bash
   cd "c:/Users/Admin/Documents/projects/Workout tracker"
   ```

2. **Start the application with Docker Compose**
   ```bash
   docker-compose up --build
   ```

   This will start three containers:
   - PostgreSQL database (port 5432)
   - FastAPI backend (port 8000)
   - React frontend (port 3000)

3. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Documentation: http://localhost:8000/api/docs
   - ReDoc: http://localhost:8000/api/redoc

### Manual Setup (Without Docker)

#### Backend Setup

1. **Create a virtual environment**
   ```bash
   cd backend
   python -m venv venv
   venv\Scripts\activate  # Windows
   ```

2. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

3. **Set up environment variables**
   ```bash
   copy .env.example .env
   # Edit .env with your database credentials
   ```

4. **Run the backend**
   ```bash
   uvicorn app.main:app --reload
   ```

#### Frontend Setup

1. **Install dependencies**
   ```bash
   cd frontend
   npm install
   ```

2. **Start the development server**
   ```bash
   npm start
   ```

## API Documentation

### Authentication Endpoints

#### POST `/api/auth/signup`
Create a new user account.

**Request Body:**
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "securepassword",
  "full_name": "John Doe"
}
```

**Response:**
```json
{
  "id": 1,
  "username": "john_doe",
  "email": "john@example.com",
  "full_name": "John Doe",
  "profile_picture": null,
  "created_at": "2025-10-23T08:39:42"
}
```

#### POST `/api/auth/login`
Login with username and password.

**Request Body (form-data):**
```
username: john_doe
password: securepassword
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

### User Endpoints

#### GET `/api/users/me`
Get current user profile (requires authentication).

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "id": 1,
  "username": "john_doe",
  "email": "john@example.com",
  "full_name": "John Doe",
  "profile_picture": null,
  "created_at": "2025-10-23T08:39:42"
}
```

#### PUT `/api/users/me`
Update user profile.

**Request Body:**
```json
{
  "full_name": "John Updated Doe",
  "profile_picture": "https://example.com/avatar.jpg"
}
```

### Exercise Endpoints

#### GET `/api/exercises/`
Get list of exercises.

**Query Parameters:**
- `skip`: Offset for pagination (default: 0)
- `limit`: Number of results (default: 100)
- `category`: Filter by category (strength, cardio, flexibility)
- `muscle_group`: Filter by muscle group

**Response:**
```json
[
  {
    "id": 1,
    "name": "Bench Press",
    "description": "Barbell bench press for chest development",
    "category": "strength",
    "muscle_group": "chest"
  }
]
```

### Workout Endpoints

#### POST `/api/workouts/`
Create a new workout.

**Request Body:**
```json
{
  "title": "Upper Body Day",
  "description": "Chest and back workout",
  "scheduled_date": "2025-10-24T10:00:00",
  "exercises": [
    {
      "exercise_id": 1,
      "sets": 4,
      "repetitions": 8,
      "weight": 80.0,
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

#### GET `/api/workouts/`
Get user's workouts.

**Query Parameters:**
- `skip`: Offset for pagination
- `limit`: Number of results
- `completed`: Filter by completion status (true/false)

#### PUT `/api/workouts/{workout_id}`
Update a workout.

**Request Body:**
```json
{
  "title": "Updated Workout",
  "completed": true,
  "comments": "Great workout today!"
}
```

#### DELETE `/api/workouts/{workout_id}`
Delete a workout.

### Reports Endpoints

#### GET `/api/reports/progress`
Get progress report with AI insights.

**Query Parameters:**
- `days`: Number of days to include (default: 30)

**Response:**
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
  "recent_workouts": [...],
  "ai_summary": "You've completed 12 out of 15 workouts...",
  "ai_recommendations": "Consider adding more cardio exercises..."
}
```

## Database Schema

### Users Table
- `id`: Primary key
- `username`: Unique username
- `email`: Unique email
- `hashed_password`: Bcrypt hashed password
- `full_name`: Optional full name
- `profile_picture`: Optional profile picture URL
- `created_at`: Account creation timestamp

### Exercises Table
- `id`: Primary key
- `name`: Exercise name (unique)
- `description`: Exercise description
- `category`: Category (strength, cardio, flexibility)
- `muscle_group`: Target muscle group

### Workouts Table
- `id`: Primary key
- `user_id`: Foreign key to users
- `title`: Workout title
- `description`: Optional description
- `scheduled_date`: Optional scheduled date/time
- `completed`: Completion status
- `completed_at`: Completion timestamp
- `comments`: Optional comments
- `created_at`: Creation timestamp
- `updated_at`: Last update timestamp

### Workout_Exercises Table (Association)
- `workout_id`: Foreign key to workouts
- `exercise_id`: Foreign key to exercises
- `sets`: Number of sets
- `repetitions`: Number of repetitions
- `weight`: Weight used (optional)
- `order`: Exercise order in workout

## Testing

### Run Backend Tests
```bash
cd backend
pytest
```

### Test Coverage
- Authentication (signup, login, duplicate prevention)
- Workout CRUD operations
- Authorization checks
- Database operations

## Environment Variables

### Backend (.env)
```env
DATABASE_URL=postgresql://postgres:admin@localhost:5432/Workout
SECRET_KEY=your-secret-key-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
OPENROUTER_API_KEY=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
```

### Frontend
```env
REACT_APP_API_URL=http://localhost:8000
```

## Security Features

- **Password Hashing**: Bcrypt with salt
- **JWT Authentication**: Secure token-based auth
- **Protected Routes**: Frontend and backend route protection
- **CORS Configuration**: Controlled cross-origin requests
- **SQL Injection Prevention**: SQLAlchemy ORM
- **Input Validation**: Pydantic schemas

## AI Integration

The application uses OpenRouter API to provide:
- **Workout Summaries**: AI-generated progress summaries
- **Personalized Recommendations**: Custom fitness advice based on workout history
- **Model**: Meta Llama 3.2 3B Instruct (free tier)

## Deployment

### Production Considerations

1. **Change SECRET_KEY**: Use a strong, random secret key
2. **Update CORS Origins**: Restrict to your domain
3. **Use Environment Variables**: Never commit sensitive data
4. **Enable HTTPS**: Use SSL/TLS certificates
5. **Database Backups**: Regular PostgreSQL backups
6. **Rate Limiting**: Add API rate limiting
7. **Logging**: Implement comprehensive logging

### Docker Production Build
```bash
docker-compose -f docker-compose.prod.yml up -d
```

## Troubleshooting

### Database Connection Issues
- Ensure PostgreSQL is running
- Check DATABASE_URL in .env
- Verify database credentials

### Frontend Can't Connect to Backend
- Check REACT_APP_API_URL
- Verify backend is running on port 8000
- Check CORS settings

### Docker Issues
- Run `docker-compose down -v` to reset
- Check Docker logs: `docker-compose logs`

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Write/update tests
5. Submit a pull request

## License

This project is open source and available under the MIT License.

## Support

For issues, questions, or contributions, please open an issue on the repository.

## Acknowledgments

- FastAPI for the excellent web framework
- React team for the UI library
- OpenRouter for AI API access
- PostgreSQL for the robust database
### https://roadmap.sh/projects/fitness-workout-tracker
