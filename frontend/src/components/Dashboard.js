import React, { useState, useEffect, useCallback } from 'react';
import { getCurrentUser, getWorkouts } from '../api';
import { Calendar, CheckCircle, Clock, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

function Dashboard({ token, setUser }) {
  const [userData, setUserData] = useState(null);
  const [workouts, setWorkouts] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    pending: 0,
  });
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [userResponse, workoutsResponse] = await Promise.all([
        getCurrentUser(token),
        getWorkouts(token),
      ]);

      setUserData(userResponse.data);
      setUser(userResponse.data);
      setWorkouts(workoutsResponse.data);

      // Calculate stats
      const total = workoutsResponse.data.length;
      const completed = workoutsResponse.data.filter((w) => w.completed).length;
      const pending = total - completed;
      setStats({ total, completed, pending });
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }, [token, setUser]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  const upcomingWorkouts = workouts
    .filter((w) => !w.completed && w.scheduled_date)
    .sort((a, b) => new Date(a.scheduled_date) - new Date(b.scheduled_date))
    .slice(0, 5);

  return (
    <div className="container">
      <h1 style={{ color: 'white', marginBottom: '2rem', fontSize: '2.5rem' }}>
        Welcome back, {userData?.full_name || userData?.username}! 👋
      </h1>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{stats.total}</div>
          <div className="stat-label">
            <TrendingUp size={20} style={{ display: 'inline', marginRight: '4px' }} />
            Total Workouts
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.completed}</div>
          <div className="stat-label">
            <CheckCircle size={20} style={{ display: 'inline', marginRight: '4px' }} />
            Completed
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.pending}</div>
          <div className="stat-label">
            <Clock size={20} style={{ display: 'inline', marginRight: '4px' }} />
            Pending
          </div>
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <Calendar size={24} style={{ display: 'inline', marginRight: '8px' }} />
              Upcoming Workouts
            </h2>
            <Link to="/workouts" className="btn btn-primary">
              View All
            </Link>
          </div>
          <div className="card-body">
            {upcomingWorkouts.length === 0 ? (
              <p style={{ color: '#718096', textAlign: 'center', padding: '2rem' }}>
                No upcoming workouts scheduled
              </p>
            ) : (
              upcomingWorkouts.map((workout) => (
                <div key={workout.id} className="workout-item">
                  <div className="workout-title">{workout.title}</div>
                  <div className="workout-meta">
                    <span>
                      <Calendar size={16} style={{ display: 'inline', marginRight: '4px' }} />
                      {new Date(workout.scheduled_date).toLocaleDateString()}
                    </span>
                    <span>{workout.exercises.length} exercises</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Quick Actions</h2>
          </div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <Link to="/workouts" className="btn btn-primary" style={{ width: '100%' }}>
              Create New Workout
            </Link>
            <Link to="/reports" className="btn btn-secondary" style={{ width: '100%' }}>
              View Progress Report
            </Link>
            <Link to="/profile" className="btn btn-secondary" style={{ width: '100%' }}>
              Update Profile
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
