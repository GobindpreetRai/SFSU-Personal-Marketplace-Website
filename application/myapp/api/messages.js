const express = require('express');
const router = express.Router();
const messageController = require('../controller/messageController.js');

// /api/messages
router.get('/conversations', messageController.messagePage); //new

router.get('/:conversation_id', messageController.convoId); //new

router.get('/', messageController.getMessages); 

router.post('/', messageController.msg); //new

module.exports = router;
