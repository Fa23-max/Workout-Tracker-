import React, { useState, useEffect, useCallback } from 'react';
import { getWorkouts, getExercises, createWorkout, updateWorkout, deleteWorkout } from '../api';
import { Plus, Calendar, CheckCircle, Clock, Trash2, Edit, X } from 'lucide-react';

function Workouts({ token }) {
  const [workouts, setWorkouts] = useState([]);
  const [exercises, setExercises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingWorkout, setEditingWorkout] = useState(null);
  const [filter, setFilter] = useState('all');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    scheduled_date: '',
    exercises: [],
  });

  const fetchData = useCallback(async () => {
    try {
      const [workoutsResponse, exercisesResponse] = await Promise.all([
        getWorkouts(token),
        getExercises(),
      ]);
      setWorkouts(workoutsResponse.data);
      setExercises(exercisesResponse.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleOpenModal = (workout = null) => {
    if (workout) {
      setEditingWorkout(workout);
      setFormData({
        title: workout.title,
        description: workout.description || '',
        scheduled_date: workout.scheduled_date
          ? new Date(workout.scheduled_date).toISOString().slice(0, 16)
          : '',
        exercises: workout.exercises.map((ex) => ({
          exercise_id: ex.id,
          sets: ex.sets,
          repetitions: ex.repetitions,
          weight: ex.weight || 0,
          order: ex.order,
        })),
      });
    } else {
      setEditingWorkout(null);
      setFormData({
        title: '',
        description: '',
        scheduled_date: '',
        exercises: [],
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingWorkout(null);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleAddExercise = () => {
    setFormData({
      ...formData,
      exercises: [
        ...formData.exercises,
        { exercise_id: exercises[0]?.id || 1, sets: 3, repetitions: 10, weight: 0, order: formData.exercises.length },
      ],
    });
  };

  const handleExerciseChange = (index, field, value) => {
    const newExercises = [...formData.exercises];
    newExercises[index][field] = field === 'exercise_id' || field === 'sets' || field === 'repetitions' || field === 'order' 
      ? parseInt(value) 
      : parseFloat(value);
    setFormData({ ...formData, exercises: newExercises });
  };

  const handleRemoveExercise = (index) => {
    const newExercises = formData.exercises.filter((_, i) => i !== index);
    setFormData({ ...formData, exercises: newExercises });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const submitData = {
        ...formData,
        scheduled_date: formData.scheduled_date ? new Date(formData.scheduled_date).toISOString() : null,
      };

      if (editingWorkout) {
        await updateWorkout(token, editingWorkout.id, submitData);
      } else {
        await createWorkout(token, submitData);
      }

      await fetchData();
      handleCloseModal();
    } catch (error) {
      console.error('Error saving workout:', error);
      alert('Failed to save workout. Please try again.');
    }
  };

  const handleDelete = async (workoutId) => {
    if (window.confirm('Are you sure you want to delete this workout?')) {
      try {
        await deleteWorkout(token, workoutId);
        await fetchData();
      } catch (error) {
        console.error('Error deleting workout:', error);
        alert('Failed to delete workout. Please try again.');
      }
    }
  };

  const handleToggleComplete = async (workout) => {
    try {
      await updateWorkout(token, workout.id, { completed: !workout.completed });
      await fetchData();
    } catch (error) {
      console.error('Error updating workout:', error);
    }
  };

  const filteredWorkouts = workouts.filter((w) => {
    if (filter === 'completed') return w.completed;
    if (filter === 'pending') return !w.completed;
    return true;
  });

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="container">
      <div className="card">
        <div className="card-header">
          <h1 className="card-title">My Workouts</h1>
          <button onClick={() => handleOpenModal()} className="btn btn-primary">
            <Plus size={20} />
            New Workout
          </button>
        </div>
        <div className="card-body">
          <div style={{ marginBottom: '1.5rem', display: 'flex', gap: '0.5rem' }}>
            <button
              onClick={() => setFilter('all')}
              className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
            >
              All ({workouts.length})
            </button>
            <button
              onClick={() => setFilter('pending')}
              className={`btn ${filter === 'pending' ? 'btn-primary' : 'btn-secondary'}`}
            >
              Pending ({workouts.filter((w) => !w.completed).length})
            </button>
            <button
              onClick={() => setFilter('completed')}
              className={`btn ${filter === 'completed' ? 'btn-primary' : 'btn-secondary'}`}
            >
              Completed ({workouts.filter((w) => w.completed).length})
            </button>
          </div>

          {filteredWorkouts.length === 0 ? (
            <p style={{ textAlign: 'center', padding: '3rem', color: '#718096' }}>
              No workouts found. Create your first workout to get started!
            </p>
          ) : (
            filteredWorkouts.map((workout) => (
              <div key={workout.id} className={`workout-item ${workout.completed ? 'completed' : ''}`}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <div style={{ flex: 1 }}>
                    <div className="workout-title">{workout.title}</div>
                    {workout.description && (
                      <p style={{ color: '#718096', marginBottom: '0.5rem' }}>{workout.description}</p>
                    )}
                    <div className="workout-meta">
                      {workout.scheduled_date && (
                        <span>
                          <Calendar size={16} style={{ display: 'inline', marginRight: '4px' }} />
                          {new Date(workout.scheduled_date).toLocaleString()}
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
                    </div>
                    {workout.comments && (
                      <p style={{ marginTop: '0.5rem', fontStyle: 'italic', color: '#718096' }}>
                        Note: {workout.comments}
                      </p>
                    )}
                    <div className="workout-exercises">
                      {workout.exercises.map((ex) => (
                        <div key={ex.id} className="exercise-item">
                          <span className="exercise-name">{ex.name}</span>
                          <span className="exercise-details">
                            {ex.sets} sets × {ex.repetitions} reps
                            {ex.weight > 0 && ` @ ${ex.weight}kg`}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', marginLeft: '1rem' }}>
                    <button
                      onClick={() => handleToggleComplete(workout)}
                      className={`btn ${workout.completed ? 'btn-secondary' : 'btn-success'}`}
                    >
                      <CheckCircle size={18} />
                    </button>
                    <button onClick={() => handleOpenModal(workout)} className="btn btn-secondary">
                      <Edit size={18} />
                    </button>
                    <button onClick={() => handleDelete(workout.id)} className="btn btn-danger">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{editingWorkout ? 'Edit Workout' : 'Create New Workout'}</h2>
              <button onClick={handleCloseModal} className="close-btn">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Title</label>
                <input
                  type="text"
                  name="title"
                  className="form-input"
                  value={formData.title}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  name="description"
                  className="form-textarea"
                  value={formData.description}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Scheduled Date & Time</label>
                <input
                  type="datetime-local"
                  name="scheduled_date"
                  className="form-input"
                  value={formData.scheduled_date}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <label className="form-label" style={{ marginBottom: 0 }}>Exercises</label>
                  <button type="button" onClick={handleAddExercise} className="btn btn-secondary">
                    <Plus size={18} />
                    Add Exercise
                  </button>
                </div>

                {formData.exercises.map((ex, index) => (
                  <div key={index} style={{ background: '#f7fafc', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <select
                        value={ex.exercise_id}
                        onChange={(e) => handleExerciseChange(index, 'exercise_id', e.target.value)}
                        className="form-select"
                        style={{ flex: 1, marginRight: '0.5rem' }}
                      >
                        {exercises.map((exercise) => (
                          <option key={exercise.id} value={exercise.id}>
                            {exercise.name} ({exercise.category})
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => handleRemoveExercise(index)}
                        className="btn btn-danger"
                      >
                        <X size={18} />
                      </button>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
                      <div>
                        <label style={{ fontSize: '0.875rem', color: '#718096' }}>Sets</label>
                        <input
                          type="number"
                          value={ex.sets}
                          onChange={(e) => handleExerciseChange(index, 'sets', e.target.value)}
                          className="form-input"
                          min="1"
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: '0.875rem', color: '#718096' }}>Reps</label>
                        <input
                          type="number"
                          value={ex.repetitions}
                          onChange={(e) => handleExerciseChange(index, 'repetitions', e.target.value)}
                          className="form-input"
                          min="1"
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: '0.875rem', color: '#718096' }}>Weight (kg)</label>
                        <input
                          type="number"
                          step="0.5"
                          value={ex.weight}
                          onChange={(e) => handleExerciseChange(index, 'weight', e.target.value)}
                          className="form-input"
                          min="0"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  {editingWorkout ? 'Update Workout' : 'Create Workout'}
                </button>
                <button type="button" onClick={handleCloseModal} className="btn btn-secondary">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Workouts;
