const express = require('express');
const router = express.Router();
const listingController = require('../controller/listingController.js');

// "/" is actually GET api/listings/

router.get("/", listingController.viewListing);

router.get("/search", listingController.search);

//api/listings/id number
router.get('/:id',listingController.idSearch);

// router.post('/listing', listingController.createListing);

// router.patch('/listing', listing);

module.exports = router;
