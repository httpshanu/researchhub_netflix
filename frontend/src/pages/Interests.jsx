import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';

const CATEGORIES = [
  'AI', 'Machine Learning', 'Cybersecurity', 'Web Development',
  'Blockchain', 'Cloud Computing', 'IoT', 'Data Science'
];

const Interests = () => {
  const { user, updateInterests } = useAuth();
  const [selected, setSelected] = useState(user?.interests || []);
  const navigate = useNavigate();

  const toggleInterest = (cat) => {
    if (selected.includes(cat)) {
      setSelected(selected.filter(i => i !== cat));
    } else {
      setSelected([...selected, cat]);
    }
  };

  const handleSave = async () => {
    await updateInterests(selected);
    navigate('/');
  };

  return (
    <div className="interests-page container fade-in">
      <div className="header">
        <h1>Select Your Interests</h1>
        <p>Tell us what you're researching to personalize your dashboard.</p>
      </div>

      <div className="interests-grid">
        {CATEGORIES.map((cat) => (
          <motion.div 
            key={cat}
            className={`interest-item glass ${selected.includes(cat) ? 'selected' : ''}`}
            onClick={() => toggleInterest(cat)}
            whileTap={{ scale: 0.95 }}
            whileHover={{ scale: 1.05 }}
          >
            {cat}
          </motion.div>
        ))}
      </div>

      <div className="actions">
        <button className="save-btn" onClick={handleSave}>Continue to Dashboard</button>
      </div>

      <style jsx="true">{`
        .interests-page {
          padding-top: 5rem;
          text-align: center;
        }

        .header h1 {
          font-size: 2.5rem;
          margin-bottom: 1rem;
        }

        .header p {
          color: var(--text-muted);
          margin-bottom: 3rem;
        }

        .interests-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
          gap: 1.5rem;
          max-width: 900px;
          margin: 0 auto;
        }

        .interest-item {
          padding: 2rem;
          border-radius: 20px;
          cursor: pointer;
          font-weight: 600;
          transition: var(--transition);
          background: var(--bg-card);
        }

        .interest-item.selected {
          background: var(--primary);
          border-color: var(--primary);
          box-shadow: 0 10px 30px rgba(229, 9, 20, 0.3);
        }

        .actions {
          margin-top: 4rem;
        }

        .save-btn {
          padding: 1.2rem 3rem;
          background: white;
          color: black;
          border-radius: 50px;
          font-weight: 700;
          font-size: 1.1rem;
          transition: var(--transition);
        }

        .save-btn:hover {
          transform: translateY(-3px);
          box-shadow: 0 10px 20px rgba(0,0,0,0.3);
        }
      `}</style>
    </div>
  );
};

export default Interests;
