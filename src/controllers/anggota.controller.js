const db = require('../config/db');
const bcrypt = require('bcryptjs');

// ================= GET SEMUA ANGGOTA =================
exports.index = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT id, nama, email, foto, role 
            FROM users 
            WHERE role = 'anggota'
            ORDER BY id DESC
        `);

        res.json(rows);

    } catch (err) {
        console.error("ERROR GET ANGGOTA:", err);
        res.status(500).json({ message: err.message });
    }
};


// ================= TAMBAH ANGGOTA =================
exports.create = async (req, res) => {
    try {
        const { nama, email, password } = req.body;

        if (!nama || !email || !password) {
            return res.status(400).json({
                message: "Nama, email, dan password wajib diisi"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await db.query(`
            INSERT INTO users (nama, email, password, role)
            VALUES (?, ?, ?, 'anggota')
        `, [nama, email, hashedPassword]);

        res.json({
            message: 'Anggota berhasil ditambahkan ✅'
        });

    } catch (err) {
        console.error("ERROR CREATE:", err);
        res.status(500).json({ message: err.message });
    }
};


// ================= UPDATE ANGGOTA =================
exports.update = async (req, res) => {
    try {
        const { id } = req.params;
        const { nama, email, password } = req.body;

        if (!nama || !email) {
            return res.status(400).json({
                message: "Nama dan email wajib diisi"
            });
        }

        if (password) {
            const hashedPassword = await bcrypt.hash(password, 10);

            await db.query(`
                UPDATE users 
                SET nama=?, email=?, password=? 
                WHERE id=? AND role='anggota'
            `, [nama, email, hashedPassword, id]);

        } else {
            await db.query(`
                UPDATE users 
                SET nama=?, email=? 
                WHERE id=? AND role='anggota'
            `, [nama, email, id]);
        }

        res.json({
            message: 'Anggota berhasil diupdate ✏️'
        });

    } catch (err) {
        console.error("ERROR UPDATE:", err);
        res.status(500).json({ message: err.message });
    }
};


// ================= DELETE ANGGOTA =================
exports.destroy = async (req, res) => {
    try {
        const { id } = req.params;

        await db.query(`
            DELETE FROM users 
            WHERE id=? AND role='anggota'
        `, [id]);

        res.json({
            message: 'Anggota berhasil dihapus ❌'
        });

    } catch (err) {
        console.error("ERROR DELETE:", err);
        res.status(500).json({ message: err.message });
    }
};