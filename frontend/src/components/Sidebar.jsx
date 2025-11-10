import { NavLink } from 'react-router-dom';

const navItems = [
  { to: '/', label: 'Dashboard', icon: '📊' },
  { to: '/invoices', label: 'Invoices', icon: '🧾' },
  { to: '/invoices/new', label: 'Create Invoice', icon: '➕' },
  { to: '/clients', label: 'Clients', icon: '👥' },
  { to: '/settings', label: 'Settings', icon: '⚙️' },
];

const Sidebar = ({ collapsed, onToggle }) => (
  <aside className={`sidebar ${collapsed ? 'sidebar--collapsed' : ''}`}>
    <div className="sidebar__header">
      <span className="sidebar__logo">InvoiceGen</span>
      <button type="button" className="sidebar__toggle" onClick={onToggle} aria-label="Toggle Sidebar">
        {collapsed ? '→' : '←'}
      </button>
    </div>
    <nav className="sidebar__nav">
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === '/'}
          className={({ isActive }) => `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`}
        >
          <span className="sidebar__icon" aria-hidden="true">
            {item.icon}
          </span>
          <span className="sidebar__text">{item.label}</span>
        </NavLink>
      ))}
    </nav>
  </aside>
);

export default Sidebar;

