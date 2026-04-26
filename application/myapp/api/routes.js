const express = require('express');
const router = express.Router();
const userController = require('../controller/userController.js');

router.get("/login", (req, res) => {
  res.sendFile(path.join(clientDistPath, "login.html"));
});

router.post('/register',userController.register);

router.post('/login',userController.login);

router.post('/logout', userController.logout);

router.get('/verify', userController.verifyPage);
router.post('/verify', userController.verify);

module.exports = router;


