const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');

router.put('/interests', auth, userController.updateInterests);
router.post('/save', auth, userController.savePaper);
router.get('/saved', auth, userController.getSavedPapers);
router.post('/history', auth, userController.addToHistory);
router.get('/history', auth, userController.getHistory);

module.exports = router;
