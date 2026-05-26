const express = require('express');
const router = express.Router();
const paperController = require('../controllers/paperController');

router.get('/arxiv', paperController.getArxivPreprints);
router.get('/', paperController.getAllPapers);
router.get('/search', paperController.searchPapers);
router.get('/recommendations/:id', paperController.getRecommendations);
router.get('/:id', paperController.getPaperById);

module.exports = router;
