const express = require('express');
const router = express.Router();

const usersController = require('../controllers/users.controller');
const { verifyToken } = require('../middlewares/auth.middleware');

// ================= GET USERS =================
router.get('/users', verifyToken, usersController.index);

// ================= TAMBAH USERS =================
router.post('/users', verifyToken, usersController.create);

// ================= UPDATE USERS =================
router.put('/users/:id', verifyToken, usersController.update);

// ================= DELETE USERS =================
router.delete('/users/:id', verifyToken, usersController.destroy);

module.exports = router;