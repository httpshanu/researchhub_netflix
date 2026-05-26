import React, { useState, useEffect } from 'react';
import { Search, Bell, User, LogOut, Sun, Moon } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import axios from 'axios';

const Navbar = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const fetchSuggestions = async () => {
      if (searchQuery.length > 1) {
        try {
          const res = await axios.get('http://localhost:5000/api/papers/search', {
            params: { query: searchQuery, perPage: 5 }
          });
          const papers = Array.isArray(res.data) ? res.data : res.data.results;
          setSuggestions((papers || []).slice(0, 5));
        } catch (err) {
          console.error(err);
        }
      } else {
        setSuggestions([]);
      }
    };
    const timer = setTimeout(fetchSuggestions, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSuggestions([]);
    }
  };

  return (
    <nav className="navbar glass">
      <div className="nav-search">
        <form onSubmit={handleSearch}>
          <Search size={18} className="search-icon" />
          <input 
            type="text" 
            placeholder="Search papers, authors..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </form>
        {suggestions.length > 0 && (
          <div className="search-suggestions glass">
            {suggestions.map(s => (
              <div 
                key={s.id} 
                className="suggestion-item"
                onClick={() => {
                  navigate(`/paper/${s.id}`);
                  setSuggestions([]);
                  setSearchQuery('');
                }}
              >
                {s.title}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="nav-actions">
        <button className="theme-toggle" onClick={toggleTheme}>
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        <div className="nav-icon-btn">
          <Bell size={20} />
          <span className="notification-dot"></span>
        </div>
        <div className="user-profile">
          <div className="avatar">{user?.name[0]}</div>
          <span className="username">{user?.name}</span>
          <div className="profile-dropdown glass">
            <Link to="/interests">Interests</Link>
            <Link to="/analytics">Analytics</Link>
            <button onClick={logout}><LogOut size={16} /> Logout</button>
          </div>
        </div>
      </div>

      <style jsx="true">{`
        .navbar {
          height: 70px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 2rem;
          position: sticky;
          top: 0;
          z-index: 100;
          border-bottom: 1px solid var(--glass-border);
        }

        .nav-search {
          position: relative;
        }

        .nav-search form {
          display: flex;
          align-items: center;
          background: var(--bg-hover);
          padding: 0.5rem 1.2rem;
          border-radius: 50px;
          width: 350px;
          border: 1px solid var(--glass-border);
        }

        .nav-search input {
          background: none;
          border: none;
          color: var(--text-main);
          width: 100%;
          outline: none;
          font-size: 0.9rem;
          margin-left: 0.8rem;
        }

        .search-suggestions {
          position: absolute;
          top: 110%;
          left: 0;
          width: 100%;
          border-radius: 12px;
          padding: 0.5rem;
          box-shadow: 0 10px 30px rgba(0,0,0,0.2);
          background: var(--bg-card);
        }

        .suggestion-item {
          padding: 0.8rem 1rem;
          cursor: pointer;
          border-radius: 8px;
          font-size: 0.85rem;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          color: var(--text-muted);
        }

        .suggestion-item:hover {
          background: var(--bg-hover);
          color: var(--text-main);
        }

        .nav-actions {
          display: flex;
          align-items: center;
          gap: 1.5rem;
        }

        .theme-toggle {
          color: var(--text-muted);
        }

        .theme-toggle:hover {
          color: var(--primary);
        }

        .nav-icon-btn {
          position: relative;
          color: var(--text-muted);
        }

        .notification-dot {
          position: absolute;
          top: -2px;
          right: -2px;
          width: 8px;
          height: 8px;
          background: var(--primary);
          border-radius: 50%;
        }

        .user-profile {
          display: flex;
          align-items: center;
          gap: 0.8rem;
          position: relative;
          cursor: pointer;
        }

        .avatar {
          width: 35px;
          height: 35px;
          background: var(--primary);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          color: white;
        }

        .username {
          font-weight: 500;
          font-size: 0.9rem;
          color: var(--text-main);
        }

        .profile-dropdown {
          position: absolute;
          top: 100%;
          right: 0;
          width: 180px;
          display: none;
          flex-direction: column;
          padding: 0.5rem;
          border-radius: 12px;
          background: var(--bg-card);
          margin-top: 0.8rem;
          box-shadow: 0 10px 30px rgba(0,0,0,0.2);
        }

        .user-profile:hover .profile-dropdown {
          display: flex;
        }

        .profile-dropdown a, .profile-dropdown button {
          padding: 0.8rem 1rem;
          font-size: 0.9rem;
          color: var(--text-muted);
          text-align: left;
          width: 100%;
          border-radius: 8px;
        }

        .profile-dropdown a:hover, .profile-dropdown button:hover {
          background: var(--bg-hover);
          color: var(--text-main);
        }

        @media (max-width: 768px) {
          .nav-search form { width: 200px; }
          .username { display: none; }
        }
      `}</style>
    </nav>
  );
};

export default Navbar;
