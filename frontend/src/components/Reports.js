import React, { useState, useEffect, useCallback } from 'react';
import { getProgressReport } from '../api';
import { TrendingUp, Calendar, CheckCircle, Clock, Sparkles, Target } from 'lucide-react';

function Reports({ token }) {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(30);

  const fetchReport = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getProgressReport(token, days);
      setReport(response.data);
    } catch (error) {
      console.error('Error fetching report:', error);
    } finally {
      setLoading(false);
    }
  }, [token, days]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  if (loading) {
    return <div className="loading">Loading your progress report...</div>;
  }

  if (!report) {
    return <div className="loading">No data available</div>;
  }

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ color: 'white', fontSize: '2.5rem', margin: 0 }}>Progress Report</h1>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            onClick={() => setDays(7)}
            className={`btn ${days === 7 ? 'btn-primary' : 'btn-secondary'}`}
          >
            7 Days
          </button>
          <button
            onClick={() => setDays(30)}
            className={`btn ${days === 30 ? 'btn-primary' : 'btn-secondary'}`}
          >
            30 Days
          </button>
          <button
            onClick={() => setDays(90)}
            className={`btn ${days === 90 ? 'btn-primary' : 'btn-secondary'}`}
          >
            90 Days
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{report.stats.total_workouts}</div>
          <div className="stat-label">
            <TrendingUp size={20} style={{ display: 'inline', marginRight: '4px' }} />
            Total Workouts
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{report.stats.completed_workouts}</div>
          <div className="stat-label">
            <CheckCircle size={20} style={{ display: 'inline', marginRight: '4px' }} />
            Completed
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{report.stats.pending_workouts}</div>
          <div className="stat-label">
            <Clock size={20} style={{ display: 'inline', marginRight: '4px' }} />
            Pending
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{report.stats.total_exercises}</div>
          <div className="stat-label">
            <Target size={20} style={{ display: 'inline', marginRight: '4px' }} />
            Total Exercises
          </div>
        </div>
      </div>

      {/* AI Insights */}
      {report.ai_summary && (
        <div className="ai-section">
          <div className="ai-title">
            <Sparkles size={24} />
            AI-Powered Insights
          </div>
          <div style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.75rem' }}>Summary</h3>
            <div className="ai-content">{report.ai_summary}</div>
          </div>
          {report.ai_recommendations && (
            <div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.75rem' }}>Recommendations</h3>
              <div className="ai-content">{report.ai_recommendations}</div>
            </div>
          )}
        </div>
      )}

      {/* Workout Breakdown */}
      <div className="grid grid-2">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Workout Categories</h2>
          </div>
          <div className="card-body">
            {report.stats.most_common_category ? (
              <div>
                <div style={{ marginBottom: '1rem' }}>
                  <div style={{ fontWeight: '500', color: '#2d3748', marginBottom: '0.5rem' }}>
                    Most Common Category
                  </div>
                  <div
                    style={{
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      color: 'white',
                      padding: '1rem',
                      borderRadius: '8px',
                      fontSize: '1.25rem',
                      fontWeight: '600',
                      textAlign: 'center',
                      textTransform: 'capitalize',
                    }}
                  >
                    {report.stats.most_common_category}
                  </div>
                </div>
                {report.stats.most_common_muscle_group && (
                  <div>
                    <div style={{ fontWeight: '500', color: '#2d3748', marginBottom: '0.5rem' }}>
                      Most Trained Muscle Group
                    </div>
                    <div
                      style={{
                        background: '#f7fafc',
                        padding: '1rem',
                        borderRadius: '8px',
                        fontSize: '1.25rem',
                        fontWeight: '600',
                        textAlign: 'center',
                        textTransform: 'capitalize',
                        color: '#667eea',
                      }}
                    >
                      {report.stats.most_common_muscle_group}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <p style={{ textAlign: 'center', color: '#718096', padding: '2rem' }}>
                No workout data available for this period
              </p>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Completion Rate</h2>
          </div>
          <div className="card-body">
            {report.stats.total_workouts > 0 ? (
              <div>
                <div
                  style={{
                    width: '100%',
                    height: '200px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                  }}
                >
                  <div
                    style={{
                      width: '150px',
                      height: '150px',
                      borderRadius: '50%',
                      background: `conic-gradient(
                        #667eea 0deg ${(report.stats.completed_workouts / report.stats.total_workouts) * 360}deg,
                        #e2e8f0 ${(report.stats.completed_workouts / report.stats.total_workouts) * 360}deg 360deg
                      )`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <div
                      style={{
                        width: '110px',
                        height: '110px',
                        borderRadius: '50%',
                        background: 'white',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '2rem',
                        fontWeight: 'bold',
                        color: '#667eea',
                      }}
                    >
                      {Math.round((report.stats.completed_workouts / report.stats.total_workouts) * 100)}%
                    </div>
                  </div>
                </div>
                <div style={{ textAlign: 'center', marginTop: '1rem', color: '#718096' }}>
                  {report.stats.completed_workouts} of {report.stats.total_workouts} workouts completed
                </div>
              </div>
            ) : (
              <p style={{ textAlign: 'center', color: '#718096', padding: '2rem' }}>
                No workouts to display
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Workouts */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            <Calendar size={24} style={{ display: 'inline', marginRight: '8px' }} />
            Recent Workouts
          </h2>
        </div>
        <div className="card-body">
          {report.recent_workouts.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#718096', padding: '2rem' }}>
              No recent workouts found
            </p>
          ) : (
            report.recent_workouts.map((workout) => (
              <div key={workout.id} className={`workout-item ${workout.completed ? 'completed' : ''}`}>
                <div className="workout-title">{workout.title}</div>
                {workout.description && (
                  <p style={{ color: '#718096', marginBottom: '0.5rem' }}>{workout.description}</p>
                )}
                <div className="workout-meta">
                  {workout.scheduled_date && (
                    <span>
                      <Calendar size={16} style={{ display: 'inline', marginRight: '4px' }} />
                      {new Date(workout.scheduled_date).toLocaleDateString()}
                    </span>
                  )}
                  <span>
                    {workout.completed ? (
                      <>
                        <CheckCircle size={16} style={{ display: 'inline', marginRight: '4px' }} />
                        Completed
                      </>
                    ) : (
                      <>
                        <Clock size={16} style={{ display: 'inline', marginRight: '4px' }} />
                        Pending
                      </>
                    )}
                  </span>
                  <span>{workout.exercises.length} exercises</span>
                </div>
                <div className="workout-exercises">
                  {workout.exercises.slice(0, 3).map((ex) => (
                    <div key={ex.id} className="exercise-item">
                      <span className="exercise-name">{ex.name}</span>
                      <span className="exercise-details">
                        {ex.sets} sets × {ex.repetitions} reps
                        {ex.weight > 0 && ` @ ${ex.weight}kg`}
                      </span>
                    </div>
                  ))}
                  {workout.exercises.length > 3 && (
                    <div style={{ textAlign: 'center', color: '#718096', fontSize: '0.875rem', marginTop: '0.5rem' }}>
                      +{workout.exercises.length - 3} more exercises
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default Reports;
