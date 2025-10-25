import React from 'react';
import { Link } from 'react-router-dom';
import { Dumbbell, LayoutDashboard, ListTodo, BarChart3, User, LogOut } from 'lucide-react';

function Navbar({ user, onLogout }) {
  return (
    <nav className="navbar">
      <div className="navbar-content">
        <Link to="/dashboard" className="navbar-brand">
          <Dumbbell size={24} style={{ display: 'inline', marginRight: '8px' }} />
          Workout Tracker
        </Link>
        <div className="navbar-menu">
          <Link to="/dashboard" className="navbar-link">
            <LayoutDashboard size={18} style={{ display: 'inline', marginRight: '4px' }} />
            Dashboard
          </Link>
          <Link to="/workouts" className="navbar-link">
            <ListTodo size={18} style={{ display: 'inline', marginRight: '4px' }} />
            Workouts
          </Link>
          <Link to="/reports" className="navbar-link">
            <BarChart3 size={18} style={{ display: 'inline', marginRight: '4px' }} />
            Reports
          </Link>
          <Link to="/profile" className="navbar-link">
            <User size={18} style={{ display: 'inline', marginRight: '4px' }} />
            Profile
          </Link>
          <button onClick={onLogout} className="btn btn-secondary">
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
