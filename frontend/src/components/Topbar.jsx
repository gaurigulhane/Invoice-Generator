import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const pageTitles = {
  '/': 'Dashboard',
  '/invoices': 'Invoices',
  '/invoices/new': 'Create Invoice',
  '/clients': 'Clients',
  '/settings': 'Settings',
};

const Topbar = ({ onToggleSidebar }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const title = pageTitles[location.pathname] || 'Invoice Generator';

  return (
    <header className="topbar">
      <button type="button" className="topbar__menu-btn" onClick={onToggleSidebar}>
        ☰
      </button>
      <h1 className="topbar__title">{title}</h1>
      <div className="topbar__actions">
        <div className="topbar__user">
          <span className="topbar__user-name">{user?.name}</span>
          {user?.companyName && <span className="topbar__user-company">{user.companyName}</span>}
        </div>
        <button type="button" className="button button--secondary" onClick={handleLogout}>
          Log out
        </button>
      </div>
    </header>
  );
};

export default Topbar;

