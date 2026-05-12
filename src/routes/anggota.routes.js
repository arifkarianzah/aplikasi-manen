const express = require('express');
const router = express.Router();

const anggotaController = require('../controllers/anggota.controller');
const { verifyToken } = require('../middlewares/auth.middleware');
const { checkRole } = require('../middlewares/role.middleware');


// 📋 GET semua anggota
router.get(
    '/',
    verifyToken,
    checkRole('admin', 'mandor'),
    anggotaController.index
);


// ➕ TAMBAH anggota (admin saja)
router.post(
    '/',
    verifyToken,
    checkRole('admin'),
    anggotaController.create
);


// ✏️ UPDATE anggota (admin saja)
router.put(
    '/:id',
    verifyToken,
    checkRole('admin'),
    anggotaController.update
);


// ❌ DELETE anggota (admin saja)
router.delete(
    '/:id',
    verifyToken,
    checkRole('admin'),
    anggotaController.destroy
);


module.exports = router;