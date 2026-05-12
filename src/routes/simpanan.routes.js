const express = require('express');
const router = express.Router();

const simpananController = require('../controllers/simpanan.controller');
const { verifyToken } = require('../middlewares/auth.middleware');

router.get('/', verifyToken, simpananController.getAll);
router.get('/total', verifyToken, simpananController.total);
router.post('/', verifyToken, simpananController.create);

module.exports = router;
