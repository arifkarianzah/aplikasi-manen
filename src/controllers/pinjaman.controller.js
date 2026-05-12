const db = require('../config/db');

exports.create = async (req, res) => {
    try {
        const userId = req.user.id;
        const { jumlah, tanggal } = req.body;
        const nominal = Number(jumlah || 0);

        if (nominal <= 0 || !tanggal) {
            return res.status(400).json({
                message: 'Jumlah dan tanggal wajib diisi dengan benar'
            });
        }

        await db.query(`
            INSERT INTO pinjaman (user_id, jumlah, sisa, tanggal)
            VALUES (?, ?, ?, ?)
        `, [userId, nominal, nominal, tanggal]);

        try {
            await db.query(`
                INSERT INTO transaksi (user_id, tipe, keterangan, jumlah, tanggal)
                VALUES (?, 'Pinjaman', 'Ambil pinjaman', ?, ?)
            `, [userId, nominal, tanggal]);
        } catch (err) {
            console.warn('Transaksi pinjaman tidak tercatat:', err.message);
        }

        res.json({ message: 'Pinjaman berhasil dibuat' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.index = async (req, res) => {
    try {
        const userId = req.user.id;

        const [rows] = await db.query(`
            SELECT *
            FROM pinjaman
            WHERE user_id = ?
            ORDER BY id DESC
        `, [userId]);

        res.json(rows);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
