const express = require('express');
const router = express.Router();

const pinjamanController = require('../controllers/pinjaman.controller');
const { verifyToken } = require('../middlewares/auth.middleware');

router.get('/', verifyToken, pinjamanController.index);
router.post('/', verifyToken, pinjamanController.create);

module.exports = router;
