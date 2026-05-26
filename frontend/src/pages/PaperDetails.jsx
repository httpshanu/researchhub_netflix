import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { 
  Bookmark, ExternalLink, ArrowLeft, Calendar, Tag, User, Building2,
  Star, Quote, Download, Trash2, Edit3, Send, CheckCircle 
} from 'lucide-react';
import { motion } from 'framer-motion';
import PaperCard from '../components/PaperCard';

const PaperDetails = () => {
  const { id } = useParams();
  const [paper, setPaper] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [notes, setNotes] = useState([]);
  const [newNote, setNewNote] = useState('');
  const [userRating, setUserRating] = useState(0);
  const [avgRating, setAvgRating] = useState({ average: 0, count: 0 });
  const [progress, setProgress] = useState('Want to Read');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [paperRes, recsRes, notesRes, ratingRes, progressRes] = await Promise.all([
          axios.get(`http://localhost:5000/api/papers/${id}`),
          axios.get(`http://localhost:5000/api/papers/recommendations/${id}`),
          axios.get(`http://localhost:5000/api/actions/notes/${id}`),
          axios.get(`http://localhost:5000/api/actions/rating/${id}`),
          axios.get(`http://localhost:5000/api/actions/progress`)
        ]);
        
        setPaper(paperRes.data);
        setRecommendations(recsRes.data);
        setNotes(notesRes.data);
        setAvgRating(ratingRes.data);
        
        const currentProgress = progressRes.data.find(p => p.paperId === id);
        if (currentProgress) setProgress(currentProgress.status);

        // Add to history
        await axios.post('http://localhost:5000/api/user/history', { paperId: id });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleRating = async (rating) => {
    try {
      await axios.post('http://localhost:5000/api/actions/rate', { paperId: id, rating });
      setUserRating(rating);
      // Refresh average
      const res = await axios.get(`http://localhost:5000/api/actions/rating/${id}`);
      setAvgRating(res.data);
    } catch (err) { alert('Error saving rating'); }
  };

  const handleAddNote = async () => {
    if (!newNote.trim()) return;
    try {
      const res = await axios.post('http://localhost:5000/api/actions/notes', { paperId: id, content: newNote });
      setNotes([...notes, res.data]);
      setNewNote('');
    } catch (err) { alert('Error adding note'); }
  };

  const deleteNote = async (noteId) => {
    try {
      await axios.delete(`http://localhost:5000/api/actions/notes/${noteId}`);
      setNotes(notes.filter(n => n.id !== noteId));
    } catch (err) { alert('Error deleting note'); }
  };

  const updateProgress = async (status) => {
    try {
      await axios.post('http://localhost:5000/api/actions/progress', { paperId: id, status });
      setProgress(status);
    } catch (err) { alert('Error updating progress'); }
  };

  const generateCitation = (format) => {
    const { author, title, year, category } = paper;
    let citation = "";
    if (format === 'IEEE') citation = `${author}, "${title}," ${category}, ${year}.`;
    if (format === 'APA') citation = `${author} (${year}). ${title}. ${category}.`;
    if (format === 'MLA') citation = `${author}. "${title}." ${category}, ${year}.`;
    
    navigator.clipboard.writeText(citation);
    alert(`Citation copied in ${format} format!`);
  };

  const downloadCitation = () => {
    const content = `IEEE: ${paper.author}, "${paper.title}," ${paper.year}.\nAPA: ${paper.author} (${paper.year}). ${paper.title}.\nMLA: ${paper.author}. "${paper.title}." ${paper.year}.`;
    const element = document.createElement("a");
    const file = new Blob([content], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `${paper.title.replace(/\s+/g, '_')}_citation.txt`;
    document.body.appendChild(element);
    element.click();
  };

  if (loading) return <div className="loading">Loading details...</div>;
  if (!paper) return <div className="container" style={{ padding: '5rem', textAlign: 'center' }}><h2>Paper not found.</h2><button onClick={() => navigate('/')}>Go Back</button></div>;

  return (
    <div className="paper-details container fade-in">
      <button className="back-btn" onClick={() => navigate(-1)}>
        <ArrowLeft size={20} /> Back to Dashboard
      </button>

      <div className="details-layout">
        <div className="details-main">
          <div className="details-content glass">
            <div className="details-header">
              <span className="category-tag">{paper.category}</span>
              <h1>{paper.title}</h1>
              <div className="meta-info">
                <span><User size={16} /> {paper.author}</span>
                <span><Calendar size={16} /> {paper.publicationDate || paper.year}</span>
                <span><Building2 size={16} /> {paper.publisher || paper.venue || 'Unknown Publisher'}</span>
                <div className="avg-rating">
                  <Star size={16} fill="#FFD700" color="#FFD700" />
                  <span>{avgRating.average} ({avgRating.count} reviews)</span>
                </div>
              </div>
            </div>

            <div className="details-section">
              <h3>Abstract</h3>
              <p>{paper.abstract}</p>
            </div>

            <div className="details-section">
              <h3>Keywords</h3>
              <div className="keywords">
                {paper.keywords.map(k => (
                  <span key={k} className="keyword"><Tag size={12} /> {k}</span>
                ))}
              </div>
            </div>

            <div className="details-section citations">
              <h3><Quote size={20} /> Cite this Paper</h3>
              <div className="citation-btns">
                <button onClick={() => generateCitation('IEEE')}>IEEE</button>
                <button onClick={() => generateCitation('APA')}>APA</button>
                <button onClick={() => generateCitation('MLA')}>MLA</button>
                <button className="download-btn" onClick={downloadCitation}><Download size={16} /> Download .txt</button>
              </div>
            </div>
          </div>

          <div className="notes-section glass">
            <h3><Edit3 size={20} /> Personal Notes</h3>
            <div className="add-note">
              <textarea 
                placeholder="Add your thoughts or key takeaways..." 
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
              />
              <button onClick={handleAddNote}><Send size={18} /> Save Note</button>
            </div>
            <div className="notes-list">
              {notes.map(note => (
                <div key={note.id} className="note-item glass">
                  <p>{note.content}</p>
                  <div className="note-footer">
                    <span>{new Date(note.updatedAt).toLocaleDateString()}</span>
                    <button onClick={() => deleteNote(note.id)}><Trash2 size={16} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="details-sidebar">
          <div className="action-card glass">
            <h3>Reading Status</h3>
            <select value={progress} onChange={(e) => updateProgress(e.target.value)} className="progress-select">
              <option value="Want to Read">Want to Read</option>
              <option value="Reading">Reading</option>
              <option value="Completed">Completed</option>
            </select>
            
            <div className="rate-section">
              <h4>Your Rating</h4>
              <div className="stars">
                {[1,2,3,4,5].map(star => (
                  <Star 
                    key={star} 
                    size={24} 
                    className={userRating >= star ? 'star-filled' : 'star-empty'}
                    onClick={() => handleRating(star)}
                    style={{ cursor: 'pointer' }}
                  />
                ))}
              </div>
            </div>

            <a href={paper.externalLink} target="_blank" rel="noopener noreferrer" className="primary-action">
              <ExternalLink size={20} /> Full Paper
            </a>
            <button className="secondary-action"><Bookmark size={20} /> Save to Library</button>
          </div>

          {recommendations.length > 0 && (
            <div className="recommendations-sidebar">
              <h3>Similar Papers</h3>
              {recommendations.map(p => (
                p.isExternal ? (
                  <a href={p.externalLink} target="_blank" rel="noopener noreferrer" key={`rec-${p.id}`} className="rec-item glass">
                    <h4>{p.title}</h4>
                    <p>{p.author}</p>
                  </a>
                ) : (
                  <Link to={`/paper/${encodeURIComponent(p.id)}`} key={`rec-${p.id}`} className="rec-item glass">
                    <h4>{p.title}</h4>
                    <p>{p.author}</p>
                  </Link>
                )
              ))}
            </div>
          )}
        </div>
      </div>

      <style jsx="true">{`
        .paper-details { padding: 2rem 0; }
        .back-btn { display: flex; align-items: center; gap: 0.5rem; color: var(--text-muted); margin-bottom: 2rem; font-weight: 500; }
        .details-layout { display: grid; grid-template-columns: 1fr 320px; gap: 2rem; }
        .details-content, .notes-section { padding: 3rem; border-radius: 24px; background: var(--bg-card); margin-bottom: 2rem; }
        .category-tag { color: var(--primary); font-weight: 800; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 1px; }
        .details-header h1 { font-size: 2.6rem; margin: 1rem 0; color: var(--text-main); }
        .meta-info { display: flex; gap: 2rem; color: var(--text-muted); margin-bottom: 2rem; flex-wrap: wrap; }
        .meta-info span, .avg-rating { display: flex; align-items: center; gap: 0.5rem; }
        .details-section { margin-bottom: 3rem; }
        .details-section h3 { margin-bottom: 1.2rem; color: var(--text-main); }
        .details-section p { line-height: 1.8; color: var(--text-muted); font-size: 1.1rem; }
        .keywords { display: flex; flex-wrap: wrap; gap: 0.8rem; }
        .keyword { background: var(--bg-hover); padding: 0.5rem 1rem; border-radius: 50px; color: var(--text-muted); font-size: 0.9rem; display: flex; align-items: center; gap: 0.4rem; }
        
        .citation-btns { display: flex; gap: 1rem; flex-wrap: wrap; }
        .citation-btns button { padding: 0.6rem 1.2rem; border-radius: 10px; background: var(--bg-hover); color: var(--text-main); font-weight: 600; border: 1px solid var(--glass-border); }
        .citation-btns .download-btn { background: var(--accent); color: white; border: none; }
        
        .add-note textarea { width: 100%; height: 100px; padding: 1.2rem; border-radius: 15px; background: var(--bg-hover); border: 1px solid var(--glass-border); color: var(--text-main); outline: none; margin-bottom: 1rem; }
        .add-note button { background: var(--primary); color: white; padding: 0.8rem 1.5rem; border-radius: 10px; font-weight: 600; display: flex; align-items: center; gap: 0.5rem; }
        .notes-list { margin-top: 2rem; display: flex; flex-direction: column; gap: 1rem; }
        .note-item { padding: 1.5rem; border-radius: 15px; }
        .note-footer { display: flex; justify-content: space-between; align-items: center; margin-top: 1rem; color: var(--text-muted); font-size: 0.8rem; }
        .note-footer button { color: #ff4444; }

        .action-card { padding: 2rem; border-radius: 24px; background: var(--bg-card); position: sticky; top: 100px; }
        .progress-select { width: 100%; padding: 1rem; border-radius: 12px; background: var(--bg-hover); border: 1px solid var(--glass-border); color: var(--text-main); margin: 1rem 0 2rem; font-weight: 600; }
        .stars { display: flex; gap: 0.5rem; margin: 1rem 0 2rem; }
        .star-filled { color: #FFD700; fill: #FFD700; }
        .star-empty { color: #444; }
        .primary-action { display: flex; align-items: center; justify-content: center; gap: 0.8rem; background: var(--primary); color: white; padding: 1rem; border-radius: 12px; font-weight: 600; margin-bottom: 1rem; width: 100%; }
        .secondary-action { display: flex; align-items: center; justify-content: center; gap: 0.8rem; background: var(--glass); color: var(--text-main); padding: 1rem; border-radius: 12px; font-weight: 600; width: 100%; border: 1px solid var(--glass-border); }

        .recommendations-sidebar { margin-top: 2rem; }
        .rec-item { display: block; padding: 1.2rem; border-radius: 15px; margin-bottom: 1rem; transition: var(--transition); }
        .rec-item:hover { background: var(--bg-hover); transform: translateX(5px); }
        .rec-item h4 { font-size: 0.95rem; margin-bottom: 0.3rem; color: var(--text-main); }
        .rec-item p { font-size: 0.8rem; color: var(--text-muted); }

        @media (max-width: 1024px) { .details-layout { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  );
};

export default PaperDetails;
