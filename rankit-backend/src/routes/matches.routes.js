const express = require('express');
const router = express.Router();
const matchesController = require('../controllers/matches.controller');

router.post('/', matchesController.createMatch);
router.post('/:id/join', matchesController.joinMatch);
router.post('/:id/finish', matchesController.finishMatch);


module.exports = router;
