import React, { useState, useEffect } from 'react';
import { Bookmark, Calendar, Eye, ExternalLink, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';

const PaperCard = ({ paper, onSave, progressStatus }) => {
  const [ratingInfo, setRatingInfo] = useState({ average: 0, count: 0 });

  useEffect(() => {
    const fetchRating = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/actions/rating/${paper.id}`);
        setRatingInfo(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchRating();
  }, [paper.id]);

  const summary = paper.description || paper.abstract || 'No abstract available.';
  const dateLabel = paper.publicationDate || paper.year || 'Date unknown';
  const publisherLabel = paper.publisher || paper.venue || 'Unknown Publisher';

  const getStatusClass = (status) => {
    switch (status) {
      case 'Want to Read': return 'status-want';
      case 'Reading': return 'status-reading';
      case 'Completed': return 'status-completed';
      default: return '';
    }
  };

  return (
    <motion.div 
      className="paper-card glass"
      whileHover={{ y: -8, scale: 1.02 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      <div className="card-top">
        <div className="card-badge">{paper.category}</div>
        {progressStatus && (
          <div className={`status-badge ${getStatusClass(progressStatus)}`}>
            {progressStatus}
          </div>
        )}
      </div>

      <h3 className="paper-title">{paper.title}</h3>
      <p className="paper-author">{paper.author}</p>
      <div className="paper-meta-line">
        <span title={publisherLabel}>{publisherLabel}</span>
        <span><Calendar size={13} /> {dateLabel}</span>
      </div>
      
      <div className="rating-mini">
        <Star size={14} fill={ratingInfo.average > 0 ? "#FFD700" : "none"} color="#FFD700" />
        <span>{ratingInfo.average} ({ratingInfo.count})</span>
      </div>

      <p className="paper-desc">{summary.substring(0, 110)}{summary.length > 110 ? '...' : ''}</p>
      
      <div className="card-footer">
        <div className="paper-year">{paper.sourceApi || 'Research'}</div>
        <div className="card-actions">
          <button onClick={() => onSave(paper.id)} title="Save to Library">
            <Bookmark size={18} />
          </button>
          <Link to={`/paper/${paper.id}`} title="View Details">
            <Eye size={18} />
          </Link>
          <a href={paper.externalLink} target="_blank" rel="noopener noreferrer" title="External Link">
            <ExternalLink size={18} />
          </a>
        </div>
      </div>

      <style jsx="true">{`
        .paper-card {
          padding: 1.5rem;
          border-radius: 20px;
          display: flex;
          flex-direction: column;
          gap: 0.8rem;
          background: var(--bg-card);
          box-shadow: 0 10px 30px rgba(0,0,0,0.1);
        }

        .card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .card-badge {
          background: rgba(229, 9, 20, 0.1);
          color: var(--primary);
          padding: 0.3rem 0.8rem;
          border-radius: 50px;
          font-size: 0.7rem;
          font-weight: 700;
          text-transform: uppercase;
        }

        .paper-title {
          font-size: 1.1rem;
          line-height: 1.4;
          font-weight: 700;
          color: var(--text-main);
          height: 3rem;
          overflow: hidden;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
        }

        .paper-author {
          font-size: 0.85rem;
          color: var(--text-muted);
        }

        .paper-meta-line {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          color: var(--text-muted);
          font-size: 0.78rem;
        }

        .paper-meta-line span {
          display: flex;
          align-items: center;
          gap: 0.3rem;
          min-width: 0;
        }

        .paper-meta-line span:first-child {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .rating-mini {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          font-size: 0.8rem;
          color: var(--text-muted);
        }

        .paper-desc {
          font-size: 0.85rem;
          color: var(--text-muted);
          line-height: 1.6;
          opacity: 0.8;
        }

        .card-footer {
          margin-top: auto;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: 1rem;
          border-top: 1px solid var(--glass-border);
        }

        .paper-year {
          font-size: 0.8rem;
          color: var(--text-muted);
          font-weight: 600;
        }

        .card-actions {
          display: flex;
          gap: 1.2rem;
        }

        .card-actions a, .card-actions button {
          color: var(--text-muted);
          transition: var(--transition);
        }

        .card-actions a:hover, .card-actions button:hover {
          color: var(--primary);
          transform: scale(1.15);
        }
      `}</style>
    </motion.div>
  );
};

export default PaperCard;
