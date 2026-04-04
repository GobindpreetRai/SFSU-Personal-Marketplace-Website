const userModel = require('../model/userModel.js');

async function register(req, res) {
  const { username, password, sfsu_email } = req.body;
  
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
      const [rows] = await userModel.duplicateCheck(username,sfsu_email);
  
      if (rows.length > 0) {
        return res.status(409).json({ error: "Email or username already in use." });
      }

try {
    const [result] = await userModel.createUser(username, password, sfsu_email);
    return res.status(201).json({
    message:  'Registration successful.', 
    user_id:  result.insertId,
    username,
    sfsu_email,
    });
}
catch (err) {
    console.error('[register]', err);
    return res.status(500).json({ error: 'Server error. Please try again later.' });
}
}

async function login(req,res) {
    const {sfsu_email, password} = req.body;
    if(!sfsu_email || !password) {
        return res.status(400).json({error: "Email and password are required."})
    }

    try {
        const [rows] = await userModel.loginUser(sfsu_email,password);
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

}
module.exports = { register, login };