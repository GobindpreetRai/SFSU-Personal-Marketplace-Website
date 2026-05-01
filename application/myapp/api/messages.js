const express = require('express');
const router = express.Router();
const messageController = require('../controller/messageController.js');
const { route } = require('./routes.js');


// router.get('/messages/conversations', messageController.messagePage); //new

// router.get('/messages/:conversation_id', messageController.ConvoId); //new

// router.post('/messages', messageController.msg); //new


module.exports = router;
