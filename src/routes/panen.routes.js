const express = require('express');
const router = express.Router();

const panenController = require('../controllers/panen.controller');
const { verifyToken } = require('../middlewares/auth.middleware');
const { checkRole } = require('../middlewares/role.middleware');


// ==============================
// ➕ INPUT PANEN (KHUSUS ANGGOTA)
// ==============================
router.post(
    '/',
    verifyToken,
    checkRole('anggota'), // ✅ hanya anggota
    panenController.create
);


// ==============================
// 📊 DASHBOARD (MANDOR & ADMIN)
// ==============================
router.get(
    '/dashboard',
    verifyToken,
    checkRole('mandor', 'admin'),
    panenController.dashboard
);


// ==============================
// 📋 LIHAT SEMUA PANEN
// ==============================
router.get(
    '/',
    verifyToken,
    checkRole('mandor', 'admin'),
    panenController.index
);

router.get(
    '/panen-nama',
    verifyToken,
    checkRole('mandor', 'admin'),
    panenController.indexNama
);


module.exports = router;
