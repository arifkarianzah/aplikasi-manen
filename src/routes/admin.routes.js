const express = require('express');
const router = express.Router();

const { verifyToken } = require('../middlewares/auth.middleware');
const { checkRole } = require('../middlewares/role.middleware');

router.get(
    '/',
    verifyToken,
    checkRole('admin'),
    (req, res) => {
        res.json({
            message: 'Halaman Admin 👑',
            user: req.user
        });
    }
);

module.exports = router;