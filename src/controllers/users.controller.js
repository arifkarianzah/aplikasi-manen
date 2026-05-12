const db = require('../config/db');
const bcrypt = require('bcryptjs');

exports.index = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT id, nama, email, role, foto
            FROM users
            ORDER BY nama ASC
        `);

        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: err.message });
    }
};

exports.create = async (req, res) => {
    try {
        const { nama, email, password, role = 'anggota' } = req.body;

        if (!nama || !email || !password) {
            return res.status(400).json({
                message: 'Nama, email, dan password wajib diisi'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await db.query(`
            INSERT INTO users (nama, email, password, role)
            VALUES (?, ?, ?, ?)
        `, [nama, email, hashedPassword, role]);

        res.json({ message: 'User berhasil ditambah' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.update = async (req, res) => {
    try {
        const { id } = req.params;
        const { nama, email } = req.body;

        if (!nama || !email) {
            return res.status(400).json({
                message: 'Nama dan email wajib diisi'
            });
        }

        await db.query(`
            UPDATE users SET nama = ?, email = ? WHERE id = ?
        `, [nama, email, id]);

        res.json({ message: 'User diupdate' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.destroy = async (req, res) => {
    try {
        const { id } = req.params;

        await db.query('DELETE FROM users WHERE id = ?', [id]);

        res.json({ message: 'User dihapus' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
