const express = require('express');
const matchController = require('./match.controller');
const { requireAuth, requireRole } = require('../../middleware/auth');

const router = express.Router();

router.get('/', matchController.listMatches);
router.get('/:id/balls', matchController.getBalls);
router.get('/:id/squads', matchController.getSquads);
router.post('/:id/simulate', requireAuth, requireRole('admin'), matchController.simulateMatch);

module.exports = router;

