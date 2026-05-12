const express = require('express');
const router = express.Router();
const path = require('path');

// 🔥 IMPORT WAJIB
const authMiddleware = require('../middlewares/auth.middleware');
const authController = require('../controllers/auth.controller');
const upload = require('../middlewares/upload');

// ROUTES LAIN
const authRoutes = require('./auth.routes');
const mandorRoutes = require('./mandor.routes');
const adminRoutes = require('./admin.routes');
const anggotaRoutes = require('./anggota.routes');
const panenRoutes = require('./panen.routes');


// 🔥 PROFILE (UPLOAD FOTO)


// ROUTES API
router.use('/auth', authRoutes);
router.use('/panen', panenRoutes);
router.use('/mandor', mandorRoutes);
router.use('/anggota', anggotaRoutes);
router.use('/admin', adminRoutes);

// 🔥 HALAMAN LOGIN
router.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../../public/index.html'));
});

module.exports = router;