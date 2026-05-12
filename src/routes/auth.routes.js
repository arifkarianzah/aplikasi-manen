const express = require('express');
const router = express.Router();


const authController = require('../controllers/auth.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const upload = require('../middlewares/upload');


// 🔐 LOGIN & REGISTER
router.post('/login', authController.login);
router.post('/register', authController.register);

// 👤 GET PROFILE (🔥 INI YANG KURANG)
router.get(
    '/profile',
    authMiddleware.verifyToken,
    authController.profile
);

// ✏️ UPDATE PROFILE + FOTO
router.put(
    '/profile',
    authMiddleware.verifyToken,
    upload.single('foto'),
    authController.updateProfile
);

module.exports = router;