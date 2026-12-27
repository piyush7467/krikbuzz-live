const express = require('express');
const matchController = require('./match.controller');
const { requireAuth, requireRole } = require('../../middleware/auth');

const router = express.Router();

router.get('/', matchController.listMatches);
router.get('/:id', matchController.getMatch);
router.get('/:id/balls', matchController.getBalls);
router.get('/:id/squads', matchController.getSquads);

// Admin-only fixture & simulation management
router.post('/', requireAuth, requireRole('admin'), matchController.createMatch);
router.patch('/:id', requireAuth, requireRole('admin'), matchController.updateMatch);
router.post('/:id/complete', requireAuth, requireRole('admin'), matchController.completeMatch);
router.post('/:id/simulate', requireAuth, requireRole('admin'), matchController.simulateMatch);

module.exports = router;
