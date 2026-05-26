const { db } = require('../config/firebase');

exports.updateInterests = async (req, res) => {
  try {
    const { interests } = req.body;
    
    const userRef = db.collection('users').doc(req.user.id);
    const doc = await userRef.get();
    
    if (!doc.exists) return res.status(404).json({ message: 'User not found' });
    
    await userRef.update({ interests });
    res.json({ message: 'Interests updated', interests });
  } catch (error) {
    res.status(500).json({ message: 'Error updating interests' });
  }
};

exports.savePaper = async (req, res) => {
  try {
    const { paperId } = req.body;
    
    const savedRef = db.collection('saved');
    const snapshot = await savedRef.where('userId', '==', req.user.id).where('paperId', '==', paperId).get();
    
    if (!snapshot.empty) return res.status(400).json({ message: 'Paper already saved' });
    
    await savedRef.add({
      userId: req.user.id,
      paperId,
      savedAt: new Date().toISOString()
    });
    
    res.json({ message: 'Paper saved' });
  } catch (error) {
    res.status(500).json({ message: 'Error saving paper' });
  }
};

exports.getSavedPapers = async (req, res) => {
  try {
    const snapshot = await db.collection('saved').where('userId', '==', req.user.id).get();
    const saved = [];
    snapshot.forEach(doc => saved.push({ id: doc.id, ...doc.data() }));
    res.json(saved);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching saved papers' });
  }
};

exports.addToHistory = async (req, res) => {
  try {
    const { paperId } = req.body;
    
    const historyRef = db.collection('history');
    
    // Check if already exists to delete
    const snapshot = await historyRef.where('userId', '==', req.user.id).where('paperId', '==', paperId).get();
    if (!snapshot.empty) {
      const batch = db.batch();
      snapshot.docs.forEach(doc => batch.delete(doc.ref));
      await batch.commit();
    }
    
    await historyRef.add({
      userId: req.user.id,
      paperId,
      readAt: new Date().toISOString()
    });
    
    res.json({ message: 'Added to history' });
  } catch (error) {
    res.status(500).json({ message: 'Error adding to history' });
  }
};

exports.getHistory = async (req, res) => {
  try {
    const snapshot = await db.collection('history')
      .where('userId', '==', req.user.id)
      .orderBy('readAt', 'desc')
      .get();
      
    const history = [];
    snapshot.forEach(doc => history.push({ id: doc.id, ...doc.data() }));
    res.json(history);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching history' });
  }
};
