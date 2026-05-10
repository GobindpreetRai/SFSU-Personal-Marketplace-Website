const express = require('express');
const router = express.Router();
const myListingsController = require('../controller/my-listingsController.js');

router.get('/', myListingsController.getMyListings);

//buyer purchased counter route

module.exports = router;
