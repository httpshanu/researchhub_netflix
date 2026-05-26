import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import axios from 'axios';
import PaperCard from '../components/PaperCard';
import { Database } from 'lucide-react';

const SearchResults = () => {
  const [results, setResults] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const query = new URLSearchParams(location.search).get('q');

  useEffect(() => {
    const fetchResults = async () => {
      setLoading(true);
      try {
        const res = await axios.get('http://localhost:5000/api/papers/search', {
          params: { query, perPage: 24 }
        });
        const papers = Array.isArray(res.data) ? res.data : res.data.results;
        setResults(papers || []);
        setMeta(Array.isArray(res.data) ? null : res.data);
      } catch (err) {
        console.error('Error searching:', err);
        setResults([]);
        setMeta(null);
      } finally {
        setLoading(false);
      }
    };
    if (query) fetchResults();
  }, [query]);

  if (loading) return <div className="loading">Searching...</div>;

  return (
    <div className="search-results container fade-in">
      <header className="page-header">
        <h1>Search Results</h1>
        <p>Showing results for: <strong>"{query}"</strong></p>
        {meta && (
          <div className="source-chip">
            <Database size={14} />
            OpenAlex free API
            <span>{meta.total.toLocaleString()} papers found</span>
          </div>
        )}
      </header>

      {results.length === 0 ? (
        <div className="empty-state glass">
          <p>No papers found matching your search criteria.</p>
        </div>
      ) : (
        <div className="grid-cards">
          {results.map(paper => (
            <PaperCard key={paper.id} paper={paper} onSave={() => alert('Saved!')} />
          ))}
        </div>
      )}

      <style jsx="true">{`
        .search-results {
          padding-top: 2rem;
          padding-bottom: 5rem;
        }

        .page-header {
          margin-bottom: 3rem;
        }

        .page-header h1 {
          font-size: 2.5rem;
          margin-bottom: 0.5rem;
        }

        .page-header p {
          color: var(--text-muted);
        }

        .source-chip {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          margin-top: 1rem;
          padding: 0.5rem 0.8rem;
          border-radius: 999px;
          background: var(--bg-hover);
          color: var(--text-muted);
          border: 1px solid var(--glass-border);
          font-size: 0.85rem;
          font-weight: 600;
        }

        .source-chip span {
          color: var(--text-main);
        }

        .empty-state {
          padding: 5rem;
          text-align: center;
          border-radius: 24px;
          color: var(--text-muted);
          background: var(--bg-card);
        }
      `}</style>
    </div>
  );
};

export default SearchResults;
