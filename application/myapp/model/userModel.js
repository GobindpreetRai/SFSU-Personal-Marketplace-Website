const pool = require('../database/database.js');

async function createUser(username, password, sfsu_email) {
  return pool.query(
    "INSERT INTO users (username, password, sfsu_email) VALUES (?, ?, ?)",
    [username, password, sfsu_email]
  );
}
//Checking for duplicate usernames and emails
async function duplicateCheck(username, sfsu_email) {
  return pool.query(
    //Is there a user with this username and email in the database?
    "SELECT username FROM users WHERE sfsu_email = ? OR username = ?",
    //ignores case sensitivity, usernames and emails must be distinct
    [sfsu_email.toLowerCase(), username]
  );
}

async function loginUser(sfsu_email, password) {
  //Checking our user_id, name, and email columns from the "users" table in the database 
  // to see if there is one registered based on email and password,
  // if so we are able to login
  return pool.query
  ("SELECT user_id, username, sfsu_email, check_role FROM users WHERE sfsu_email = ? AND password = ?",
    //Tries to match email and password with what is found from query results
    [sfsu_email.toLowerCase(), password] 
  );
}

module.exports = { createUser, duplicateCheck, loginUser };