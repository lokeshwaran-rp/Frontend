import { LogOut, Workflow, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import StatusBadge from './StatusBadge';

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const homePath = user?.role === 'CREATOR' ? '/creator' : user?.role === 'EXECUTOR' ? '/executor' : '/login';

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={homePath} className="brand">
          <span className="brand-icon">
            <Workflow size={20} />
          </span>
          <div>
            <span className="brand-title">TaskFlow</span>
            <span className="brand-sub">FSD-42 Dependency System</span>
          </div>
        </Link>

        {isAuthenticated && user ? (
          <div className="nav-right">
            <div className="user-pill">
              <ShieldCheck size={15} />
              <span className="user-name">{user.name}</span>
              <StatusBadge value={user.role} />
            </div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={handleLogout}>
              <LogOut size={15} />
              Logout
            </button>
          </div>
        ) : (
          <div className="nav-right">
            <Link to="/login" className="btn btn-ghost btn-sm">Login</Link>
            <Link to="/register" className="btn btn-primary btn-sm">Register</Link>
          </div>
        )}
      </div>
    </header>
  );
}
