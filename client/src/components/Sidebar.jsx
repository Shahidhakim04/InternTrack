import { NavLink } from 'react-router-dom';
import { BriefcaseBusiness, LayoutDashboard, UserRound } from 'lucide-react';

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/applications', label: 'Applications', icon: BriefcaseBusiness },
  { to: '/profile', label: 'Profile', icon: UserRound },
];

export default function Sidebar({ isOpen = false, onNavigate }) {
  return (
    <aside className={`sidebar${isOpen ? ' sidebar-open' : ''}`} aria-label="Main navigation">
      <NavLink className="sidebar-brand" to="/dashboard" onClick={onNavigate}>
        <span className="brand-mark">I</span>
        <span>InternTrack</span>
      </NavLink>
      <nav className="sidebar-nav">
        <p className="sidebar-label">Workspace</p>
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
          >
            <Icon size={19} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <p className="sidebar-footer">Keep your career moving.</p>
    </aside>
  );
}
