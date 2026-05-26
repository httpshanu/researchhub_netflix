const express = require('express');
const router = express.Router();
const actionController = require('../controllers/actionController');
const auth = require('../middleware/auth');

// Ratings
router.post('/rate', auth, actionController.ratePaper);
router.get('/rating/:paperId', actionController.getAverageRating);

// Notes
router.post('/notes', auth, actionController.addNote);
router.get('/notes/:paperId', auth, actionController.getNotes);
router.delete('/notes/:id', auth, actionController.deleteNote);

// Progress
router.post('/progress', auth, actionController.updateProgress);
router.get('/progress', auth, actionController.getUserProgress);

module.exports = router;
