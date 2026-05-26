import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import PaperCard from '../components/PaperCard';
import { motion } from 'framer-motion';
import { Star, Clock, TrendingUp, BookOpen } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [papers, setPapers] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [papersRes, historyRes] = await Promise.all([
          axios.get('http://localhost:5000/api/papers'),
          axios.get('http://localhost:5000/api/user/history')
        ]);
        setPapers(papersRes.data);
        setHistory(historyRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleSave = async (paperId) => {
    try {
      await axios.post('http://localhost:5000/api/user/save', { paperId });
      alert('Paper saved to library!');
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving paper');
    }
  };

  if (loading) return (
    <div className="container">
      <div className="shimmer" style={{ height: '200px', borderRadius: '20px', margin: '2rem 0' }}></div>
      <div className="grid-cards">
        {[1,2,3,4].map(i => <div key={i} className="shimmer" style={{ height: '300px', borderRadius: '20px' }}></div>)}
      </div>
    </div>
  );

  const recommended = papers.filter(p => user?.interests?.includes(p.category));
  const trending = papers.filter(p => p.trending);
  const recentViews = history.slice(0, 5).map(h => papers.find(p => p.id === h.paperId)).filter(Boolean);

  return (
    <div className="dashboard container fade-in">
      <header className="dashboard-header">
        <motion.h1 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          Welcome back, {user?.name} 👋
        </motion.h1>
        <p>Your personalized research hub is ready.</p>
      </header>

      {/* Analytics Summary Widget */}
      <div className="analytics-grid">
        <div className="stat-card glass">
          <h4><Clock size={16} /> Reading Time</h4>
          <div className="value">{history.length * 15} mins</div>
          <div className="progress-bar"><div className="fill" style={{ width: '65%' }}></div></div>
        </div>
        <div className="stat-card glass">
          <h4><TrendingUp size={16} /> Papers Read</h4>
          <div className="value">{history.length}</div>
          <p>+3 since last week</p>
        </div>
        <div className="stat-card glass" style={{ borderLeft: '4px solid var(--primary)' }}>
          <h4><BookOpen size={16} /> Top Category</h4>
          <div className="value">{user?.interests?.[0] || 'N/A'}</div>
          <p>Based on your interests</p>
        </div>
      </div>

      {recentViews.length > 0 && (
        <section className="dashboard-section">
          <h2><Clock size={20} /> Recently Viewed</h2>
          <div className="scroll-section">
            {recentViews.map(paper => (
              <div key={`recent-${paper.id}`}>
                <PaperCard paper={paper} onSave={handleSave} />
              </div>
            ))}
          </div>
        </section>
      )}

      {recommended.length > 0 && (
        <section className="dashboard-section">
          <h2><Star size={20} /> Recommended for You</h2>
          <div className="grid-cards">
            {recommended.map(paper => (
              <PaperCard key={paper.id} paper={paper} onSave={handleSave} />
            ))}
          </div>
        </section>
      )}

      <section className="dashboard-section">
        <h2><TrendingUp size={20} /> Trending Now</h2>
        <div className="grid-cards">
          {trending.map(paper => (
            <PaperCard key={paper.id} paper={paper} onSave={handleSave} />
          ))}
        </div>
      </section>

      <style jsx="true">{`
        .dashboard { padding: 2rem 0; }
        .dashboard-header { margin-bottom: 3rem; }
        .dashboard-header h1 { font-size: 2.8rem; margin-bottom: 0.5rem; color: var(--text-main); }
        .dashboard-header p { color: var(--text-muted); font-size: 1.1rem; }
        .dashboard-section { margin-bottom: 4rem; }
        .dashboard-section h2 { 
          font-size: 1.6rem; 
          margin-bottom: 2rem; 
          display: flex; 
          align-items: center; 
          gap: 0.8rem; 
          color: var(--text-main);
        }
        .progress-bar { 
          width: 100%; 
          height: 6px; 
          background: var(--bg-hover); 
          border-radius: 10px; 
          margin-top: 1rem; 
          overflow: hidden;
        }
        .progress-bar .fill { 
          height: 100%; 
          background: var(--primary); 
          border-radius: 10px; 
        }
        .stat-card p { font-size: 0.8rem; color: #00c851; font-weight: 600; margin-top: 0.2rem; }
      `}</style>
    </div>
  );
};

export default Dashboard;
