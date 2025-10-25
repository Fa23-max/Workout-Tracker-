import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_URL,
});

// Auth
export const signup = (userData) => api.post('/api/auth/signup', userData);
export const login = (username, password) => {
  const formData = new FormData();
  formData.append('username', username);
  formData.append('password', password);
  return api.post('/api/auth/login', formData);
};

// Users
export const getCurrentUser = (token) =>
  api.get('/api/users/me', {
    headers: { Authorization: `Bearer ${token}` },
  });

export const updateUserProfile = (token, userData) =>
  api.put('/api/users/me', userData, {
    headers: { Authorization: `Bearer ${token}` },
  });

// Exercises
export const getExercises = (params = {}) => api.get('/api/exercises/', { params });

// Workouts
export const getWorkouts = (token, params = {}) =>
  api.get('/api/workouts/', {
    headers: { Authorization: `Bearer ${token}` },
    params,
  });

export const getWorkout = (token, workoutId) =>
  api.get(`/api/workouts/${workoutId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

export const createWorkout = (token, workoutData) =>
  api.post('/api/workouts/', workoutData, {
    headers: { Authorization: `Bearer ${token}` },
  });

export const updateWorkout = (token, workoutId, workoutData) =>
  api.put(`/api/workouts/${workoutId}`, workoutData, {
    headers: { Authorization: `Bearer ${token}` },
  });

export const deleteWorkout = (token, workoutId) =>
  api.delete(`/api/workouts/${workoutId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

// Reports
export const getProgressReport = (token, days = 30) =>
  api.get('/api/reports/progress', {
    headers: { Authorization: `Bearer ${token}` },
    params: { days },
  });

export default api;
