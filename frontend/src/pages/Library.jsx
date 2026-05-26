import React, { useState, useEffect } from 'react';
import axios from 'axios';
import PaperCard from '../components/PaperCard';
import { Bookmark, Filter } from 'lucide-react';

const Library = () => {
  const [savedPapers, setSavedPapers] = useState([]);
  const [progressData, setProgressData] = useState([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [savedRes, papersRes, progressRes] = await Promise.all([
          axios.get('http://localhost:5000/api/user/saved'),
          axios.get('http://localhost:5000/api/papers'),
          axios.get('http://localhost:5000/api/actions/progress')
        ]);
        
        const savedIds = savedRes.data.map(s => s.paperId);
        const filtered = papersRes.data.filter(p => savedIds.includes(p.id));
        
        setSavedPapers(filtered);
        setProgressData(progressRes.data);
      } catch (err) {
        console.error('Error fetching library:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const getProgressForPaper = (id) => progressData.find(p => p.paperId === id)?.status || 'Want to Read';

  const filteredPapers = savedPapers.filter(p => {
    if (filter === 'All') return true;
    return getProgressForPaper(p.id) === filter;
  });

  if (loading) return <div className="loading">Loading Library...</div>;

  return (
    <div className="library container fade-in">
      <header className="page-header">
        <div className="header-text">
          <h1><Bookmark size={32} color="#e50914" /> My Library</h1>
          <p>Your curated collection of research papers.</p>
        </div>
        <div className="filter-section glass">
          <Filter size={18} />
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="All">All Status</option>
            <option value="Want to Read">Want to Read</option>
            <option value="Reading">Reading</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
      </header>

      {filteredPapers.length === 0 ? (
        <div className="empty-state glass">
          <p>No papers found in this category.</p>
        </div>
      ) : (
        <div className="grid-cards">
          {filteredPapers.map(paper => (
            <PaperCard 
              key={paper.id} 
              paper={paper} 
              onSave={() => alert('Already saved!')} 
              progressStatus={getProgressForPaper(paper.id)}
            />
          ))}
        </div>
      )}

      <style jsx="true">{`
        .library { padding: 2rem 0; }
        .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 3rem; }
        .header-text h1 { font-size: 2.5rem; display: flex; align-items: center; gap: 1rem; margin-bottom: 0.5rem; }
        .header-text p { color: var(--text-muted); font-size: 1.1rem; }

        .filter-section { display: flex; align-items: center; gap: 0.8rem; padding: 0.8rem 1.5rem; border-radius: 50px; }
        .filter-section select { background: none; border: none; color: var(--text-main); font-weight: 600; outline: none; cursor: pointer; }

        .empty-state { padding: 5rem; text-align: center; border-radius: 24px; color: var(--text-muted); background: var(--bg-card); }
        
        @media (max-width: 768px) {
          .page-header { flex-direction: column; align-items: flex-start; gap: 1.5rem; }
        }
      `}</style>
    </div>
  );
};

export default Library;
