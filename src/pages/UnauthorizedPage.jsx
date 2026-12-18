import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function UnauthorizedPage() {
  const { user } = useAuth();
  const dashboardPath = user?.role === 'CREATOR' ? '/creator' : user?.role === 'EXECUTOR' ? '/executor' : '/login';

  return (
    <div className="auth-wrapper">
      <div className="auth-card center-text">
        <div className="auth-badge danger">
          <ShieldAlert size={22} />
        </div>
        <h1>Access Restricted (403)</h1>
        <p className="muted">
          Your current role ({user?.role || 'Guest'}) does not have permission to view this dashboard.
        </p>
        <Link to={dashboardPath} className="btn btn-primary">
          Go to Your Dashboard
        </Link>
      </div>
    </div>
  );
}
