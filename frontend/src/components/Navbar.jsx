import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { roleHome, useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  const handleLogout = () => {
    logout();
    close();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <Link to={isAuthenticated ? roleHome(user.role) : '/login'} className="navbar-brand" onClick={close}>
        Smart Campus Complaints
      </Link>

      <button
        type="button"
        className="navbar-toggle"
        aria-label="Toggle navigation"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        Menu
      </button>

      <nav className={open ? 'navbar-links open' : 'navbar-links'}>
        {!isAuthenticated && (
          <>
            <NavLink to="/login" onClick={close}>Login</NavLink>
            <NavLink to="/register" onClick={close}>Register</NavLink>
          </>
        )}

        {isAuthenticated && user.role === 'student' && (
          <NavLink to="/student" onClick={close}>Student Portal</NavLink>
        )}

        {isAuthenticated && user.role === 'admin' && (
          <NavLink to="/admin" onClick={close}>Admin Portal</NavLink>
        )}

        {isAuthenticated && (
          <>
            <span className="navbar-user">{user.name} ({user.role})</span>
            <button type="button" className="navbar-logout" onClick={handleLogout}>Logout</button>
          </>
        )}
      </nav>
    </header>
  );
}