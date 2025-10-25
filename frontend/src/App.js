import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Signup from './components/Signup';
import Dashboard from './components/Dashboard';
import Workouts from './components/Workouts';
import Reports from './components/Reports';
import Profile from './components/Profile';
import Navbar from './components/Navbar';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
  }, [token]);

  const handleLogin = (newToken) => {
    setToken(newToken);
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
  };

  return (
    <Router>
      <div className="App">
        {token && <Navbar user={user} onLogout={handleLogout} />}
        <Routes>
          <Route
            path="/login"
            element={token ? <Navigate to="/dashboard" /> : <Login onLogin={handleLogin} />}
          />
          <Route
            path="/signup"
            element={token ? <Navigate to="/dashboard" /> : <Signup onLogin={handleLogin} />}
          />
          <Route
            path="/dashboard"
            element={token ? <Dashboard token={token} setUser={setUser} /> : <Navigate to="/login" />}
          />
          <Route
            path="/workouts"
            element={token ? <Workouts token={token} /> : <Navigate to="/login" />}
          />
          <Route
            path="/reports"
            element={token ? <Reports token={token} /> : <Navigate to="/login" />}
          />
          <Route
            path="/profile"
            element={token ? <Profile token={token} user={user} setUser={setUser} /> : <Navigate to="/login" />}
          />
          <Route path="/" element={<Navigate to={token ? "/dashboard" : "/login"} />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
