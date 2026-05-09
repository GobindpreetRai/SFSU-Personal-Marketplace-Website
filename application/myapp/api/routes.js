const express = require('express');
const router = express.Router();
const userController = require('../controller/userController.js');

// /api/"route name"
router.get("/login", (req, res) => {
  res.sendFile(path.join(clientDistPath, "login.html"));
});

router.post('/register',userController.register);

router.post('/login',userController.login);

router.post('/logout', userController.logout);

router.get('/verify', userController.verifyPage);
router.post('/verify', userController.verify);

router.get('/users/me', userController.getMe);

router.post('/forgot-password',userController.resetPasswordRequest); //NEW
router.get('/resetPasswordPage',userController.resetPasswordPage); //NEW
router.post('/resetPassword',userController.resetPassword);

// router.post('/report-issue',);
// router.get('/users/me',);
// router.post('/users/me');

module.exports = router;


