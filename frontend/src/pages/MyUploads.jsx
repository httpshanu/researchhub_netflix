import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Upload, FileText, Trash2, CheckCircle, Loader, File, Search } from 'lucide-react';
import { motion } from 'framer-motion';

const MyUploads = () => {
  const [uploads, setUploads] = useState([]);
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [abstract, setAbstract] = useState('');
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    fetchUploads();
  }, []);

  const fetchUploads = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/uploads');
      setUploads(res.data);
    } catch (err) { console.error(err); }
  };

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected && selected.type === 'application/pdf') {
      setFile(selected);
      setTitle(selected.name.replace('.pdf', ''));
    } else {
      alert('Please upload a PDF file.');
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type === 'application/pdf') {
        setFile(droppedFile);
        setTitle(droppedFile.name.replace('.pdf', ''));
      } else {
        alert('Please upload a PDF file.');
      }
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('pdf', file);
    formData.append('title', title);
    formData.append('abstract', abstract);

    try {
      await axios.post('http://localhost:5000/api/uploads', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setFile(null);
      setTitle('');
      setAbstract('');
      fetchUploads();
      alert('Paper uploaded successfully!');
    } catch (err) {
      alert('Upload failed. Ensure backend is running.');
    } finally {
      setUploading(false);
    }
  };

  const deleteUpload = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/uploads/${id}`);
      setUploads(uploads.filter(u => u.id !== id));
    } catch (err) { alert('Error deleting file'); }
  };

  return (
    <div className="uploads container fade-in">
      <header className="page-header">
        <h1><Upload size={32} color="#e50914" /> My Uploads</h1>
        <p>Upload and manage your own research papers and PDFs.</p>
      </header>

      <div className="uploads-layout">
        <div className="upload-form-section glass">
          <h3>Upload New Paper</h3>
          <form onSubmit={handleUpload}>
            <div 
              className={`drop-zone ${dragActive ? 'active' : ''} ${file ? 'has-file' : ''}`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              {file ? (
                <div className="file-info">
                  <File size={40} color="#e50914" />
                  <span>{file.name}</span>
                  <button type="button" onClick={() => setFile(null)}>Remove</button>
                </div>
              ) : (
                <div className="drop-content">
                  <Upload size={40} />
                  <p>Drag and drop your PDF or <span>browse</span></p>
                  <input type="file" accept=".pdf" onChange={handleFileChange} />
                </div>
              )}
            </div>

            <div className="input-group">
              <label>Paper Title</label>
              <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>

            <div className="input-group">
              <label>Brief Abstract (Optional)</label>
              <textarea value={abstract} onChange={(e) => setAbstract(e.target.value)} />
            </div>

            <button type="submit" className="upload-btn" disabled={!file || uploading}>
              {uploading ? <><Loader className="spin" size={18} /> Uploading...</> : 'Upload Paper'}
            </button>
          </form>
        </div>

        <div className="uploads-list-section glass">
          <h3>Recent Uploads</h3>
          <div className="uploads-list">
            {uploads.map(u => (
              <div key={u.id} className="upload-item glass">
                <div className="u-icon"><FileText size={24} /></div>
                <div className="u-details">
                  <h4>{u.metadata.title}</h4>
                  <p>{u.originalName} • {(u.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
                <div className="u-actions">
                  <button className="del-btn" onClick={() => deleteUpload(u.id)}><Trash2 size={18} /></button>
                </div>
              </div>
            ))}
            {uploads.length === 0 && <p className="empty">No uploads yet.</p>}
          </div>
        </div>
      </div>

      <style jsx="true">{`
        .uploads { padding: 2rem 0; }
        .page-header { margin-bottom: 3rem; }
        .page-header h1 { font-size: 2.5rem; display: flex; align-items: center; gap: 1rem; margin-bottom: 0.5rem; }
        .page-header p { color: var(--text-muted); font-size: 1.1rem; }

        .uploads-layout { display: grid; grid-template-columns: 1fr 1.2fr; gap: 2rem; }
        .upload-form-section, .uploads-list-section { padding: 2.5rem; border-radius: 24px; background: var(--bg-card); }
        .upload-form-section h3, .uploads-list-section h3 { margin-bottom: 2rem; }

        .drop-zone { border: 2px dashed var(--glass-border); border-radius: 20px; padding: 3rem; text-align: center; position: relative; margin-bottom: 1.5rem; transition: var(--transition); }
        .drop-zone.active { border-color: var(--primary); background: rgba(229, 9, 20, 0.05); }
        .drop-zone.has-file { border-style: solid; border-color: var(--primary); }
        .drop-content span { color: var(--primary); font-weight: 600; text-decoration: underline; }
        .drop-zone input { position: absolute; top: 0; left: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; }

        .file-info { display: flex; flex-direction: column; align-items: center; gap: 1rem; }
        .file-info button { color: #ff4444; font-size: 0.9rem; font-weight: 600; }

        .input-group { margin-bottom: 1.5rem; }
        .input-group label { display: block; margin-bottom: 0.5rem; font-size: 0.9rem; color: var(--text-muted); }
        .input-group input, .input-group textarea { width: 100%; padding: 1rem; border-radius: 12px; background: var(--bg-hover); border: 1px solid var(--glass-border); color: var(--text-main); outline: none; }
        .input-group textarea { height: 80px; resize: none; }

        .upload-btn { width: 100%; padding: 1.2rem; border-radius: 12px; background: var(--primary); color: white; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 0.8rem; }
        .upload-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        
        .upload-item { display: flex; align-items: center; gap: 1.2rem; padding: 1.2rem; border-radius: 15px; margin-bottom: 1rem; }
        .u-icon { color: var(--primary); }
        .u-details { flex: 1; }
        .u-details h4 { font-size: 1rem; margin-bottom: 0.2rem; color: var(--text-main); }
        .u-details p { font-size: 0.8rem; color: var(--text-muted); }
        .del-btn { color: #ff4444; transition: var(--transition); }
        .del-btn:hover { transform: scale(1.1); }

        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

        @media (max-width: 1024px) { .uploads-layout { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  );
};

export default MyUploads;
