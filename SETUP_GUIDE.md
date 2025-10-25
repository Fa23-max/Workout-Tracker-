# Workout Tracker - Quick Setup Guide

## 🚀 Quick Start (Recommended)

### Using Docker Compose (Easiest Method)

1. **Open PowerShell in the project directory**
   ```powershell
   cd "c:\Users\Admin\Documents\projects\Workout tracker"
   ```

2. **Start all services**
   ```powershell
   docker-compose up --build
   ```

3. **Wait for services to start** (first time may take 2-3 minutes)
   - You'll see logs from database, backend, and frontend
   - Wait for "Compiled successfully!" from frontend

4. **Access the application**
   - Open browser: http://localhost:3000
   - API Docs: http://localhost:8000/api/docs

5. **Create your account**
   - Click "Sign up" on the login page
   - Fill in your details
   - Start tracking workouts!

### Stopping the Application
```powershell
# Press Ctrl+C in the terminal, then:
docker-compose down
```

### Restarting (After First Build)
```powershell
docker-compose up
```

---

## 🔧 Manual Setup (Alternative)

### Prerequisites
- Python 3.11+
- Node.js 18+
- PostgreSQL 15+

### Step 1: Database Setup

1. **Install PostgreSQL** (if not installed)
   - Download from: https://www.postgresql.org/download/windows/

2. **Create Database**
   ```sql
   -- Open pgAdmin or psql
   CREATE DATABASE "Workout";
   ```

### Step 2: Backend Setup

1. **Navigate to backend directory**
   ```powershell
   cd backend
   ```

2. **Create virtual environment**
   ```powershell
   python -m venv venv
   .\venv\Scripts\Activate.ps1
   ```

3. **Install dependencies**
   ```powershell
   pip install -r requirements.txt
   ```

4. **Create .env file**
   ```powershell
   copy .env.example .env
   ```

5. **Edit .env file** with your settings:
   ```env
   DATABASE_URL=postgresql://postgres:admin@localhost:5432/Workout
   SECRET_KEY=your-secret-key-here
   OPENROUTER_API_KEY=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
   ```

6. **Run the backend**
   ```powershell
   uvicorn app.main:app --reload
   ```

   Backend will start on: http://localhost:8000

### Step 3: Frontend Setup

1. **Open new terminal, navigate to frontend**
   ```powershell
   cd frontend
   ```

2. **Install dependencies**
   ```powershell
   npm install
   ```

3. **Start development server**
   ```powershell
   npm start
   ```

   Frontend will open automatically at: http://localhost:3000

---

## 📝 First Time Usage

### 1. Create an Account
- Navigate to http://localhost:3000
- Click "Sign up"
- Enter:
  - Username (unique)
  - Email
  - Full Name (optional)
  - Password

### 2. Explore Pre-loaded Exercises
- The database is automatically seeded with 36+ exercises
- Categories: Strength, Cardio, Flexibility
- Muscle groups: Chest, Back, Legs, Shoulders, Arms, Core

### 3. Create Your First Workout
- Go to "Workouts" tab
- Click "New Workout"
- Add:
  - Title (e.g., "Upper Body Day")
  - Description (optional)
  - Schedule date/time (optional)
  - Exercises with sets, reps, and weight

### 4. Track Progress
- Mark workouts as complete
- Add comments to workouts
- View progress in "Reports" tab

### 5. Get AI Insights
- Go to "Reports" tab
- View AI-generated summaries and recommendations
- Select different time periods (7, 30, 90 days)

---

## 🧪 Testing

### Run Backend Tests
```powershell
cd backend
pytest
```

### Test API Endpoints
Visit: http://localhost:8000/api/docs
- Interactive API documentation
- Test all endpoints directly
- View request/response schemas

---

## 🐛 Troubleshooting

### Port Already in Use
```powershell
# Find and kill process on port 8000
netstat -ano | findstr :8000
taskkill /PID <PID> /F

# Find and kill process on port 3000
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Database Connection Error
1. Verify PostgreSQL is running
2. Check credentials in .env
3. Ensure database "Workout" exists

### Docker Issues
```powershell
# Reset everything
docker-compose down -v
docker-compose up --build

# View logs
docker-compose logs backend
docker-compose logs frontend
docker-compose logs db
```

### Frontend Can't Connect to Backend
1. Check backend is running (http://localhost:8000)
2. Verify REACT_APP_API_URL in frontend
3. Check browser console for CORS errors

### Module Not Found Errors
```powershell
# Backend
cd backend
pip install -r requirements.txt

# Frontend
cd frontend
npm install
```

---

## 📊 Database Information

### Connection Details
- **Host**: localhost (or db in Docker)
- **Port**: 5432
- **Database**: Workout
- **User**: postgres
- **Password**: admin

### Tables Created Automatically
- `users` - User accounts
- `exercises` - Exercise library
- `workouts` - Workout plans
- `workout_exercises` - Workout-exercise associations

---

## 🔑 API Authentication

### Getting a Token
1. **Sign up** via API or frontend
2. **Login** to get JWT token
3. **Use token** in Authorization header:
   ```
   Authorization: Bearer <your-token>
   ```

### Token Expiration
- Default: 30 minutes
- Configurable in .env: `ACCESS_TOKEN_EXPIRE_MINUTES`

---

## 🎨 Customization

### Change Color Scheme
Edit `frontend/src/index.css`:
```css
/* Main gradient */
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

/* Change to your colors */
background: linear-gradient(135deg, #YOUR_COLOR_1 0%, #YOUR_COLOR_2 100%);
```

### Add More Exercises
Edit `backend/app/seed_data.py` and add to the exercises list.

### Modify AI Model
Edit `backend/app/routers/reports.py`:
```python
"model": "meta-llama/llama-3.2-3b-instruct:free"
# Change to any OpenRouter supported model
```

---

## 📱 Mobile Access

### Access from Phone (Same Network)
1. Find your computer's IP address:
   ```powershell
   ipconfig
   ```
2. Look for IPv4 Address (e.g., 192.168.1.100)
3. On phone, visit: http://192.168.1.100:3000

### Update CORS Settings
Edit `backend/app/main.py`:
```python
allow_origins=["http://localhost:3000", "http://192.168.1.100:3000"]
```

---

## 🚀 Production Deployment

### Environment Variables to Change
1. **SECRET_KEY**: Generate a strong random key
2. **DATABASE_URL**: Use production database
3. **OPENROUTER_API_KEY**: Use your own key
4. **CORS Origins**: Restrict to your domain

### Build for Production
```powershell
# Frontend
cd frontend
npm run build

# Backend
cd backend
# Use gunicorn or uvicorn with workers
uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
```

---

## 💡 Tips

1. **Backup Database**: Regular PostgreSQL backups
2. **Update Dependencies**: Keep packages up to date
3. **Monitor Logs**: Check logs for errors
4. **Use Strong Passwords**: Especially for production
5. **API Rate Limiting**: Consider adding for production

---

## 📞 Support

- Check README.md for detailed documentation
- Review API docs at /api/docs
- Check logs for error messages
- Ensure all services are running

---

## ✅ Verification Checklist

- [ ] PostgreSQL running
- [ ] Backend running on port 8000
- [ ] Frontend running on port 3000
- [ ] Can access http://localhost:3000
- [ ] Can create an account
- [ ] Can login successfully
- [ ] Can create a workout
- [ ] Can view reports
- [ ] AI insights are working

---

**Enjoy tracking your workouts! 💪**
