const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const authService = require('../services/auth.service');

const allowedRoles = ['admin', 'mandor', 'anggota'];

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: 'Email dan password wajib diisi'
            });
        }

        const user = await authService.login(email.trim(), password);

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET || 'SECRET123',
            { expiresIn: '8h' }
        );

        res.json({
            message: 'Login berhasil',
            token,
            user
        });
    } catch (error) {
        res.status(401).json({
            message: error.message || 'Login gagal'
        });
    }
};

const register = async (req, res) => {
    try {
        const { nama, email, password, role = 'anggota' } = req.body;
        const cleanEmail = String(email || '').trim().toLowerCase();
        const cleanRole = String(role || '').trim().toLowerCase();

        if (!nama || !cleanEmail || !password || !cleanRole) {
            return res.status(400).json({
                message: 'Semua field wajib diisi'
            });
        }

        if (!allowedRoles.includes(cleanRole)) {
            return res.status(400).json({
                message: 'Role tidak valid'
            });
        }

        const [cek] = await db.execute(
            'SELECT id FROM users WHERE email = ? LIMIT 1',
            [cleanEmail]
        );

        if (cek.length > 0) {
            return res.status(400).json({
                message: 'Email sudah terdaftar'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await db.execute(
            'INSERT INTO users (nama, email, password, role) VALUES (?, ?, ?, ?)',
            [nama.trim(), cleanEmail, hashedPassword, cleanRole]
        );

        res.json({
            message: 'User berhasil didaftarkan'
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const profile = async (req, res) => {
    try {
        const userId = req.user.id;

        const [rows] = await db.execute(
            'SELECT id, nama, email, role, foto FROM users WHERE id = ?',
            [userId]
        );

        res.json({
            data: rows[0] || null
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: 'Gagal ambil profile'
        });
    }
};

const updateProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        const nama = req.body.nama?.trim();
        const email = req.body.email?.trim().toLowerCase();

        if (!nama || !email) {
            return res.status(400).json({
                message: 'Nama dan email wajib diisi'
            });
        }

        const [existing] = await db.execute(
            'SELECT id FROM users WHERE email = ? AND id <> ? LIMIT 1',
            [email, userId]
        );

        if (existing.length > 0) {
            return res.status(400).json({
                message: 'Email sudah digunakan user lain'
            });
        }

        let query = 'UPDATE users SET nama = ?, email = ?';
        const params = [nama, email];

        if (req.file) {
            query += ', foto = ?';
            params.push(req.file.filename);
        }

        query += ' WHERE id = ?';
        params.push(userId);

        await db.execute(query, params);

        const [rows] = await db.execute(
            'SELECT id, nama, email, role, foto FROM users WHERE id = ?',
            [userId]
        );

        res.json({
            message: 'Profil berhasil diupdate',
            data: rows[0]
        });
    } catch (err) {
        console.error('ERROR UPDATE:', err);

        res.status(500).json({
            message: 'Server error',
            error: err.message
        });
    }
};

module.exports = {
    login,
    register,
    profile,
    updateProfile
};
