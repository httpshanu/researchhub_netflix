import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart2, PieChart, Activity, Award, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';

const Analytics = () => {
  const [history, setHistory] = useState([]);
  const [papers, setPapers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [historyRes, papersRes] = await Promise.all([
          axios.get('http://localhost:5000/api/user/history'),
          axios.get('http://localhost:5000/api/papers')
        ]);
        setHistory(historyRes.data);
        setPapers(papersRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="loading">Loading Analytics...</div>;

  // Analytics Logic
  const viewedPapers = history.map(h => papers.find(p => p.id === h.paperId)).filter(Boolean);
  
  const categoryCount = {};
  viewedPapers.forEach(p => {
    categoryCount[p.category] = (categoryCount[p.category] || 0) + 1;
  });

  const sortedCategories = Object.entries(categoryCount).sort((a, b) => b[1] - a[1]);
  const topCategory = sortedCategories[0]?.[0] || 'None';

  const colors = ['#e50914', '#0071ad', '#00c851', '#ffbb33', '#aa66cc', '#33b5e5'];

  return (
    <div className="analytics container fade-in">
      <header className="page-header">
        <h1><BarChart2 size={32} color="#e50914" /> Research Analytics</h1>
        <p>Insights into your reading habits and research interests.</p>
      </header>

      <div className="analytics-grid">
        <motion.div className="stat-card glass" whileHover={{ y: -5 }}>
          <h4><Activity size={20} /> Total Exploration</h4>
          <div className="value">{history.length}</div>
          <p>Papers visited in total</p>
        </motion.div>
        
        <motion.div className="stat-card glass" whileHover={{ y: -5 }} style={{ borderLeft: '4px solid #0071ad' }}>
          <h4><Award size={20} /> Top Topic</h4>
          <div className="value">{topCategory}</div>
          <p>You mostly read {topCategory} papers</p>
        </motion.div>

        <motion.div className="stat-card glass" whileHover={{ y: -5 }}>
          <h4><TrendingUp size={20} /> Consistency</h4>
          <div className="value">Level 4</div>
          <p>Researcher Rank</p>
        </motion.div>
      </div>

      <div className="charts-layout">
        <div className="chart-container glass">
          <h3><PieChart size={20} /> Interest Distribution</h3>
          <div className="category-list">
            {sortedCategories.map(([cat, count], idx) => (
              <div key={cat} className="category-stat">
                <div className="cat-info">
                  <span>{cat}</span>
                  <span>{count} papers</span>
                </div>
                <div className="cat-bar-bg">
                  <div className="cat-bar-fill" style={{ 
                    width: `${(count / history.length) * 100}%`,
                    background: colors[idx % colors.length]
                  }}></div>
                </div>
              </div>
            ))}
            {sortedCategories.length === 0 && <p>Start reading to see your stats!</p>}
          </div>
        </div>

        <div className="insights-container glass">
          <h3>AI-Powered Insights</h3>
          <ul className="insights-list">
            <li>You are 40% more active in <strong>{topCategory}</strong> than other topics.</li>
            <li>Your peak research time is between <strong>8 PM and 11 PM</strong>.</li>
            <li>Recommended next step: Explore <strong>Cloud Computing</strong> to broaden your tech stack.</li>
          </ul>
        </div>
      </div>

      <style jsx="true">{`
        .analytics { padding: 2rem 0; }
        .page-header { margin-bottom: 3rem; }
        .page-header h1 { font-size: 2.5rem; display: flex; align-items: center; gap: 1rem; margin-bottom: 0.5rem; }
        .page-header p { color: var(--text-muted); font-size: 1.1rem; }

        .charts-layout { display: grid; grid-template-columns: 1fr 400px; gap: 2rem; margin-top: 2rem; }
        .chart-container, .insights-container { padding: 2rem; border-radius: 24px; background: var(--bg-card); }
        .chart-container h3, .insights-container h3 { margin-bottom: 2rem; display: flex; align-items: center; gap: 0.8rem; }
        
        .category-list { display: flex; flex-direction: column; gap: 1.5rem; }
        .cat-info { display: flex; justify-content: space-between; margin-bottom: 0.5rem; font-weight: 500; font-size: 0.9rem; }
        .cat-bar-bg { width: 100%; height: 8px; background: var(--bg-hover); border-radius: 10px; overflow: hidden; }
        .cat-bar-fill { height: 100%; background: var(--primary); border-radius: 10px; }

        .insights-list { display: flex; flex-direction: column; gap: 1.5rem; }
        .insights-list li { color: var(--text-muted); line-height: 1.6; position: relative; padding-left: 1.5rem; }
        .insights-list li::before { content: '•'; color: var(--primary); font-size: 1.5rem; position: absolute; left: 0; top: -5px; }

        @media (max-width: 1024px) { .charts-layout { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  );
};

export default Analytics;
