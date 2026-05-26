import React, { useState, useEffect } from 'react';
import axios from 'axios';
import PaperCard from '../components/PaperCard';
import { History as HistoryIcon, Clock } from 'lucide-react';

const History = () => {
  const [historyPapers, setHistoryPapers] = useState([]);
  const [progressData, setProgressData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [historyRes, papersRes, progressRes] = await Promise.all([
          axios.get('http://localhost:5000/api/user/history'),
          axios.get('http://localhost:5000/api/papers'),
          axios.get('http://localhost:5000/api/actions/progress')
        ]);
        
        const historyIds = historyRes.data.map(h => h.paperId);
        const uniqueIds = [...new Set(historyIds)];
        const filtered = uniqueIds.map(id => papersRes.data.find(p => p.id === id)).filter(Boolean);
        
        setHistoryPapers(filtered);
        setProgressData(progressRes.data);
      } catch (err) {
        console.error('Error fetching history:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const getProgressForPaper = (id) => progressData.find(p => p.paperId === id)?.status;

  if (loading) return <div className="loading">Loading History...</div>;

  return (
    <div className="history container fade-in">
      <header className="page-header">
        <h1><HistoryIcon size={32} color="#e50914" /> Reading History</h1>
        <p>A timeline of your research journey.</p>
      </header>

      {historyPapers.length === 0 ? (
        <div className="empty-state glass">
          <Clock size={40} style={{ marginBottom: '1rem', opacity: 0.5 }} />
          <p>No reading history found. Start exploring!</p>
        </div>
      ) : (
        <div className="grid-cards">
          {historyPapers.map(paper => (
            <PaperCard 
              key={paper.id} 
              paper={paper} 
              onSave={() => alert('Saved!')} 
              progressStatus={getProgressForPaper(paper.id)}
            />
          ))}
        </div>
      )}

      <style jsx="true">{`
        .history { padding: 2rem 0; }
        .page-header { margin-bottom: 3rem; }
        .page-header h1 { font-size: 2.5rem; display: flex; align-items: center; gap: 1rem; margin-bottom: 0.5rem; }
        .page-header p { color: var(--text-muted); font-size: 1.1rem; }
        .empty-state { padding: 5rem; text-align: center; border-radius: 24px; color: var(--text-muted); background: var(--bg-card); display: flex; flex-direction: column; align-items: center; }
      `}</style>
    </div>
  );
};

export default History;
