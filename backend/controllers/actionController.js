const { db } = require('../config/firebase');

// Ratings
exports.ratePaper = async (req, res) => {
  try {
    const { paperId, rating } = req.body;
    
    const ratingsRef = db.collection('ratings');
    const snapshot = await ratingsRef.where('userId', '==', req.user.id).where('paperId', '==', paperId).get();
    
    if (!snapshot.empty) {
      const batch = db.batch();
      snapshot.docs.forEach(doc => batch.delete(doc.ref));
      await batch.commit();
    }
    
    await ratingsRef.add({
      userId: req.user.id,
      paperId,
      rating,
      createdAt: new Date().toISOString()
    });
    
    res.json({ message: 'Rating saved' });
  } catch (error) {
    res.status(500).json({ message: 'Error saving rating' });
  }
};

exports.getAverageRating = async (req, res) => {
  try {
    const { paperId } = req.params;
    const snapshot = await db.collection('ratings').where('paperId', '==', paperId).get();
    
    if (snapshot.empty) return res.json({ average: 0, count: 0 });
    
    let sum = 0;
    let count = 0;
    snapshot.forEach(doc => {
      sum += doc.data().rating;
      count++;
    });
    
    const average = sum / count;
    res.json({ average: average.toFixed(1), count });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching average rating' });
  }
};

// Notes
exports.addNote = async (req, res) => {
  try {
    const { paperId, content } = req.body;
    
    const notesRef = db.collection('notes');
    const newNote = {
      userId: req.user.id,
      paperId,
      content,
      updatedAt: new Date().toISOString()
    };
    
    const docRef = await notesRef.add(newNote);
    res.json({ id: docRef.id, ...newNote });
  } catch (error) {
    res.status(500).json({ message: 'Error adding note' });
  }
};

exports.getNotes = async (req, res) => {
  try {
    const { paperId } = req.params;
    const snapshot = await db.collection('notes')
      .where('userId', '==', req.user.id)
      .where('paperId', '==', paperId)
      .get();
      
    const notes = [];
    snapshot.forEach(doc => notes.push({ id: doc.id, ...doc.data() }));
    res.json(notes);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching notes' });
  }
};

exports.deleteNote = async (req, res) => {
  try {
    const { id } = req.params;
    const noteRef = db.collection('notes').doc(id);
    const doc = await noteRef.get();
    
    if (doc.exists && doc.data().userId === req.user.id) {
        await noteRef.delete();
        res.json({ message: 'Note deleted' });
    } else {
        res.status(404).json({ message: 'Note not found or unauthorized' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Error deleting note' });
  }
};

// Progress
exports.updateProgress = async (req, res) => {
  try {
    const { paperId, status } = req.body;
    
    const progressRef = db.collection('progress');
    const snapshot = await progressRef.where('userId', '==', req.user.id).where('paperId', '==', paperId).get();
    
    if (!snapshot.empty) {
      const batch = db.batch();
      snapshot.docs.forEach(doc => batch.delete(doc.ref));
      await batch.commit();
    }
    
    await progressRef.add({
      userId: req.user.id,
      paperId,
      status,
      updatedAt: new Date().toISOString()
    });
    
    res.json({ message: 'Progress updated' });
  } catch (error) {
    res.status(500).json({ message: 'Error updating progress' });
  }
};

exports.getUserProgress = async (req, res) => {
  try {
    const snapshot = await db.collection('progress').where('userId', '==', req.user.id).get();
    const progress = [];
    snapshot.forEach(doc => progress.push({ id: doc.id, ...doc.data() }));
    res.json(progress);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching progress' });
  }
};
