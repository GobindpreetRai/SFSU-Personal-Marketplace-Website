const pool = require('../database/database.js');

async function getListing() {
    return pool.query(
            `SELECT listing_id, seller_id, title, description, tags, status, price
            FROM listings
            WHERE status = 'Active'
            ORDER BY price`
    );
}

async function filterTag(tag) {
    return pool.query(
            `SELECT listing_id, seller_id, title, description, tags, status, price
             FROM listings
             WHERE title LIKE ? AND status = 'active'
             ORDER BY price`,
             [`%${tag}%`]
    );
}

async function filterQuery(query) {
    return pool.query(
            `SELECT listing_id, seller_id, title, description, tags, status, price
             FROM listings
             WHERE title LIKE ? AND status = 'active'
             ORDER BY price`,
             [`%${query}%`]
    );
}

async function idQuery(listingId) {
    return pool.query(
            `SELECT listing_id, seller_id, title, description, tags, status, price
            FROM listings
            WHERE listing_id = ?`,
            [listingId]
    );
}

module.exports = { 
    getListing, 
    filterQuery,
    filterTag,
    idQuery,
}
