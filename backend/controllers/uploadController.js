const fs = require('fs');
const { db } = require('../config/firebase');

exports.uploadPaper = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    const newUpload = {
      userId: req.user.id,
      title: req.body.title || req.file.originalname,
      description: req.body.abstract || 'No abstract available',
      filename: req.file.filename,
      category: req.body.category || 'General',
      uploadedAt: new Date().toISOString()
    };

    const docRef = await db.collection('uploads').add(newUpload);
    res.status(201).json({ id: docRef.id, ...newUpload });
  } catch (error) {
    res.status(500).json({ message: 'Error uploading file' });
  }
};

exports.getUploads = async (req, res) => {
  try {
    const snapshot = await db.collection('uploads').where('userId', '==', req.user.id).get();
    const uploads = [];
    snapshot.forEach(doc => uploads.push({ id: doc.id, ...doc.data() }));
    res.json(uploads);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching uploads' });
  }
};

exports.deleteUpload = async (req, res) => {
  try {
    const { id } = req.params;
    const uploadRef = db.collection('uploads').doc(id);
    const doc = await uploadRef.get();
    
    if (!doc.exists || doc.data().userId !== req.user.id) {
        return res.status(404).json({ message: 'Upload not found or unauthorized' });
    }

    // Delete file from disk
    const filePath = `uploads/${doc.data().filename}`;
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await uploadRef.delete();
    res.json({ message: 'Upload deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting upload' });
  }
};
