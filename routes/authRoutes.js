const express = require('express');
const router = express.Router();
const { loginConGoogle, logout, simularLogin } = require('../controllers/authController');

router.post('/google', loginConGoogle);
router.post('/logout', logout);
router.post('/simular-login', simularLogin);

module.exports = router;