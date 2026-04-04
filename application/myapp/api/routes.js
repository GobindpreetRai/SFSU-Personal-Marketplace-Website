const express = require('express');
const router = express.Router();
const pool = require('../database/database'); // or wherever your pool is defined
const userController = require('../controller/userController.js');

router.get("/login", (req, res) => {
  res.sendFile(path.join(clientDistPath, "login.html"));
});

router.post('/register',userController.register);

router.post('/login', async (req, res) => {
    //Attempt to log in
    const {sfsu_email, password} = req.body;

    if(!sfsu_email || !password) {
        return res.status(400).json({error: "Email and password are required."})
    }

    try {
        const [rows] = await pool.query(
        //Checking our user_id, name, and email columns from the "users" table in the database 
        // to see if there is one registered based on email and password,
        // if so we are able to login
        "SELECT user_id, username, sfsu_email, check_role FROM users WHERE sfsu_email = ? AND password = ?",
        //Tries to match email and password with what is found from query results
        [sfsu_email.toLowerCase(), password] 
        );

        if (rows.length === 0) {
            //Query finds no matches
            return res.status(401).json({ error: "Invalid email or password." });
        }

        return res.status(200).json({
            message: 'Login successful.',
            user: {
            user: rows[0].user_id,
            username: rows[0].username,
            sfsu_email: rows[0].sfsu_email,
            check_role: rows[0].check_role,
            },
        });
    }
    catch (err) {
        console.error('[login]', err);
        //mysql is down and returns server error for developer to see. Client never sees this.
        return res.status(500).json({ error: 'Server error. Please try again later.' });
    }
    });

module.exports = router;


