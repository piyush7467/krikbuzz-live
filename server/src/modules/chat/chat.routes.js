const express = require('express');
const chatController = require('./chat.controller');
const { requireAuth } = require('../../middleware/auth');

const router = express.Router({ mergeParams: true });

router.get('/chat', chatController.listMessages);
router.post('/chat', requireAuth, chatController.postMessage);

module.exports = router;

