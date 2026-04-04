const pool = require('../database/database.js');

async function createUser(username, password, sfsu_email) {
  return pool.query(
    "INSERT INTO users (username, password_, sfsu_email) VALUES (?, ?, ?)",
    [username, password, sfsu_email]
  );
}

module.exports = { createUser };