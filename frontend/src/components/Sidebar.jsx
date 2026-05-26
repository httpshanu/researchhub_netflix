import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Bookmark, History, Layout, Settings, Cpu, BarChart2, Upload, BookOpen } from 'lucide-react';

const Sidebar = () => {
  const menuItems = [
    { name: 'Dashboard', icon: <Home size={20} />, path: '/' },
    { name: 'My Library', icon: <Bookmark size={20} />, path: '/library' },
    { name: 'Reading History', icon: <History size={20} />, path: '/history' },
    { name: 'My Uploads', icon: <Upload size={20} />, path: '/uploads' },
    { name: 'Analytics', icon: <BarChart2 size={20} />, path: '/analytics' },
    { name: 'Interests', icon: <Cpu size={20} />, path: '/interests' },
  ];

  return (
    <aside className="sidebar glass">
      <div className="logo-section">
        <h1 className="logo"><BookOpen size={28} color="#e50914" /> Research<span>Hub</span></h1>
      </div>

      <nav className="sidebar-nav">
        <ul>
          {menuItems.map((item) => (
            <li key={item.name}>
              <NavLink 
                to={item.path} 
                className={({ isActive }) => isActive ? 'active' : ''}
              >
                {item.icon}
                <span>{item.name}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="sidebar-footer">
        <NavLink to="/settings">
          <Settings size={20} />
          <span>Settings</span>
        </NavLink>
      </div>

      <style jsx="true">{`
        .sidebar {
          width: var(--sidebar-width);
          height: 100vh;
          position: fixed;
          left: 0;
          top: 0;
          display: flex;
          flex-direction: column;
          border-right: 1px solid var(--glass-border);
          z-index: 101;
          background: var(--bg-card);
        }

        .logo-section {
          padding: 2.5rem 1.5rem;
        }

        .logo {
          font-size: 1.5rem;
          font-weight: 700;
          letter-spacing: -1px;
          display: flex;
          align-items: center;
          gap: 0.8rem;
          color: var(--text-main);
        }

        .logo span {
          color: var(--primary);
        }

        .sidebar-nav {
          flex: 1;
          padding: 0 1rem;
        }

        .sidebar-nav ul {
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
        }

        .sidebar-nav a {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 0.9rem 1.2rem;
          border-radius: 14px;
          color: var(--text-muted);
          font-weight: 500;
          transition: var(--transition);
        }

        .sidebar-nav a:hover {
          background: var(--bg-hover);
          color: var(--text-main);
          transform: translateX(5px);
        }

        .sidebar-nav a.active {
          background: var(--primary);
          color: white;
          box-shadow: 0 8px 20px rgba(229, 9, 20, 0.2);
        }

        .sidebar-footer {
          padding: 1.5rem 1rem;
          border-top: 1px solid var(--glass-border);
        }

        .sidebar-footer a {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 0.9rem 1.2rem;
          color: var(--text-muted);
        }

        @media (max-width: 1024px) {
          .sidebar {
            transform: translateX(-100%);
            transition: transform 0.3s ease;
          }
        }
      `}</style>
    </aside>
  );
};

export default Sidebar;
