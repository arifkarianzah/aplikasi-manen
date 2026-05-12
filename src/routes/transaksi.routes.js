const express = require('express');
const router = express.Router();

const transaksiController = require('../controllers/transaksi.controller');
const { verifyToken } = require('../middlewares/auth.middleware');

router.get('/', verifyToken, transaksiController.index);

module.exports = router;
