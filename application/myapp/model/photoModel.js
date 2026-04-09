const pool = require('../database/database.js');

// Save a photo record to the database
const savePhoto = async (user_id, listing_id, filename, file_path) => {
  const [result] = await pool.query(
    `INSERT INTO photos (seller_id, listing_id, filename, image_file_path)
     VALUES (?, ?, ?, ?)`,
    [user_id, listing_id, filename, file_path]
  );
  return result;
};

// Get all photos for a specific listing
const getPhotosByListing = async (listing_id) => {
  const [rows] = await pool.query(
    `SELECT photo_id, seller_id, listing_id, filename, image_file_path
     FROM photos
     WHERE listing_id = ?`,
    [listing_id]
  );
  return rows;
};

module.exports = { savePhoto, getPhotosByListing };