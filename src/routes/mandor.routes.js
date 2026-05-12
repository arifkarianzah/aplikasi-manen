const express = require('express');
const router = express.Router();

// 🔥 import yang benar
const { verifyToken } = require('../middlewares/auth.middleware');
const { checkRole } = require('../middlewares/role.middleware');


// 🔥 route
router.get('/', verifyToken, (req, res) => {
    res.json({
        message: 'Selamat datang Mandor 👷',
        user: req.user
    });
});

router.get(
    '/',
    verifyToken,
    checkRole('mandor', 'admin'), // 🔥 hanya mandor & admin
    (req, res) => {
        res.json({
            message: 'Halaman Mandor 👷',
            user: req.user
        });
    }
);

router.get(
    '/admin',
    verifyToken,
    checkRole('admin'),
    (req, res) => {
        res.json({
            message: 'Halaman Admin 👑'
        });
    }
);

module.exports = router;