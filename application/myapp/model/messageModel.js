// const pool = require('../database/database.js');

// // Get all conversations for a user
// async function getConversations(user_id) {
//   return pool.query(
//     `SELECT c.convo_id, c.buyer_id, c.seller_id, c.listing_id, c.created_at,
//             l.title AS listing_title
//      FROM conversations c
//      JOIN listings l ON c.listing_id = l.listing_id
//      WHERE c.buyer_id = ? OR c.seller_id = ?
//      ORDER BY c.created_at DESC`,
//     [user_id, user_id]
//   );
// }

// // Get all messages in a conversation
// async function getMessagesByConvoId(conversation_id) {
//   return pool.query(
//     `SELECT m.message_id, m.convo_id, m.author_id, m.message_content, m.created_at,
//             u.username AS author_username
//      FROM messages m
//      JOIN users u ON m.author_id = u.user_id
//      WHERE m.convo_id = ?
//      ORDER BY m.created_at ASC`,
//     [conversation_id]
//   );
// }

// // Send a message
// async function createMessage(convo_id, author_id, message_content) {
//   return pool.query(
//     `INSERT INTO messages (convo_id, author_id, message_content)
//      VALUES (?, ?, ?)`,
//     [convo_id, author_id, message_content]
//   );
// }

// // Create a new conversation
// async function createConversation(buyer_id, seller_id, listing_id) {
//   return pool.query(
//     `INSERT INTO conversations (buyer_id, seller_id, listing_id)
//      VALUES (?, ?, ?)`,
//     [buyer_id, seller_id, listing_id]
//   );
// }

// // Check if conversation already exists
// async function findConversation(buyer_id, seller_id, listing_id) {
//   return pool.query(
//     `SELECT convo_id FROM conversations 
//      WHERE buyer_id = ? AND seller_id = ? AND listing_id = ?`,
//     [buyer_id, seller_id, listing_id]
//   );
// }

// module.exports = { getConversations, getMessagesByConvoId, createMessage, createConversation, findConversation };