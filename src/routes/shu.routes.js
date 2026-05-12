const express = require('express');
const router = express.Router();

const shuController = require('../controllers/shu.controller');
const { verifyToken } = require('../middlewares/auth.middleware');

router.get('/', verifyToken, shuController.index);

module.exports = router;
