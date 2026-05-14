const pool = require('../database/database.js');

// Create a new transaction
async function createTransaction(listing_id, seller_id, buyer_id, price, status) {
    const [result] = await pool.query(
        `INSERT INTO transactions (listing_id, seller_id, buyer_id, price, status)
         VALUES (?, ?, ?, ?, ?)`,
        [listing_id, seller_id, buyer_id, price, status]
    );
    return result;
}

// Get all transactions for a seller (for account page sold count)
async function getTransactionsBySeller(seller_id) {
    const [rows] = await pool.query(
        `SELECT transaction_id, listing_id, buyer_id, price, status, created_at
         FROM transactions
         WHERE seller_id = ?
         ORDER BY created_at DESC`,
        [seller_id]
    );
    return rows;
}

// Get all transactions for a buyer
async function getTransactionsByBuyer(buyer_id) {
    const [rows] = await pool.query(
        `SELECT transaction_id, listing_id, seller_id, price, status, created_at
         FROM transactions
         WHERE buyer_id = ?
         ORDER BY created_at DESC`,
        [buyer_id]
    );
    return rows;
}

module.exports = { createTransaction, getTransactionsBySeller, getTransactionsByBuyer };
