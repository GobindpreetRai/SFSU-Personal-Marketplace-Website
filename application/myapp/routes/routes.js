const express = require('express');
const router = express.Router();
const pool = require('../database/database.js'); // or wherever your pool is defined

router.get("/login", (req, res) => {
  res.sendFile(path.join(clientDistPath, "login.html"));
});

// app.get("/about", (req, res) => {
//   res.sendFile(path.join(clientDistPath, "about.html"));
// });

// // IMPORTANT: For React Router routes like /about, serve index.html for any non-API route
// app.get("*", (req, res) => {
//   res.sendFile(path.join(clientDistPath, "index.html"));
// });

router.post('/register', async (req, res) => {
    //Request to register a user from frontend
    const {username, password, sfsu_email} = req.body;
    
    //If any are null, send status code back and error with json message
    if (!username || !password || !sfsu_email) {
        return res.status(400).json({ error: 'username, password, sfsu email are required.' });
    }
    
    //Max username length on mysql is 50, reject if registering with one over that
    if (username.length > 50) {
        return res.status(400).json({ error: 'Username length too long' });
    }

    //Max password length on mysql is 255, reject if registering with one over that
    if (password.length > 255) {
         return res.status(400).json({ error: 'Password length too long' });
    }

    //If email does not end in "@sfsu.edu" exactly, reject register request
    const SFSU_EMAILRE = /^[a-zA-Z0-9.%+-]+@sfsu.edu$/i;
    if (!SFSU_EMAILRE.test(sfsu_email)) {
        return res.status(400).json({ error: "Only SFSU email addresses (@sfsu.edu) are allowed." });
    }
    
    //Checking for duplicate usernames and emails
    const [rows] = await pool.query(
        //Is there a user with this username and email in the database?
        "SELECT username FROM users WHERE email = ? OR username = ?",
        //ignores case sensitivity, usernames and emails must be distinct
        [email.toLowerCase(), username]
    );

    if (rows.length > 0) {
      return res.status(409).json({ error: "Email or username already in use." });
    }

    //Adding a user into the database
    try {
        const [result] = await pool.query(
        `INSERT INTO users (username, password, sfsu_email) VALUES (?, ?, ?)`,
        [username, password, sfsu_email]
        );

        return res.status(201).json({
        message:  'Registration successful.', 
        user_id:  result.insertId,
        username,
        sfsu_email,
        });

    } catch (err) {
        console.error('[register]', err);
        return res.status(500).json({ error: 'Server error. Please try again later.' });
    }
});

module.exports = router;


