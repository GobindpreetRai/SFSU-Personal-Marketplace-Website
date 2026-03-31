const express = require('express');
const router = express.Router();
const pool = require('../database/database'); // or wherever your pool is defined

// "/" is actually GET routes/listings/
router.get("/", async (req, res) => {
    try {
        console.log("HELLO");
        const [rows] = await pool.query(
            `SELECT listing_id, seller_id, title, description, tags, status, created_at
            FROM listings
            WHERE status = 'active'
            ORDER BY created_at DESC`
        );
        return res.status(200).json({
            message: "All active listings displayed",
            listings: rows
        });
    }
    catch (err) {
        console.error('[register]', err);
                console.log("HELEEEEEEELO");

        return res.status(500).json({ error: 'Server error. Please try again laterRRRRRRRR1.' });
    }
});

router.get("/search", async (req, res) => {
    const {query, tag} = req.query;

    try {
        let rows;
        if (query) {
          // Direct title search
            [rows] = await pool.query(
            `SELECT listing_id, seller_id, title, description, tags, status, created_at
             FROM listings
             WHERE title LIKE ? AND status = 'active'
             ORDER BY created_at DESC`,
          [`%${query}%`]
        ); 
        } else {
        // Tag search
            [rows] = await pool.query(
            `SELECT listing_id, seller_id, title, description, tags, status, created_at
            FROM listings
            WHERE tags LIKE ? AND status = 'active'
            ORDER BY created_at DESC`,
          [`%${tag}%`]
        );
        }
        //checking if these are truly equal
    if (rows.length === 0) {
        return res.status(404).json({ error: 'No listings found.' });
    }
 
    return res.status(200).json({ listings: rows });
 
    }catch (err) {
      console.error('[listings search]', err);
      return res.status(500).json({ error: 'Server error. Please try again later2.' });
    }
});

//routes/listings/id number
router.get('/:id', async (req, res) => {
  const listingId = parseInt(req.params.id, 10);
 
  if (isNaN(listingId)) {
    return res.status(400).json({ error: 'Invalid listing ID.' });
  }
 
  try {
    const [rows] = await pool.query(
      `SELECT listing_id, seller_id, title, description, tags, status, created_at
       FROM listings
       WHERE listing_id = ?`,
      [listingId]
    );
 
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found.' });
    }
 
    return res.status(200).json({ listing: rows[0] });
 
  } catch (err) {
    console.error('[listings GET one]', err);
    return res.status(500).json({ error: 'Server error. Please try again later3.' });
  }
});

module.exports = router;
