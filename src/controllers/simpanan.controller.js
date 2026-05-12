const db = require('../config/db');

exports.create = async (req, res) => {
    try {
        const { jenis, jumlah, tanggal } = req.body;
        const userId = req.user.id;
        const nominal = Number(jumlah || 0);

        if (!jenis || nominal <= 0 || !tanggal) {
            return res.status(400).json({
                message: 'Jenis, jumlah, dan tanggal wajib diisi dengan benar'
            });
        }

        await db.query(
            'INSERT INTO simpanan (user_id, jenis, jumlah, tanggal) VALUES (?, ?, ?, ?)',
            [userId, jenis, nominal, tanggal]
        );

        try {
            await db.query(
                "INSERT INTO transaksi (user_id, tipe, keterangan, jumlah, tanggal) VALUES (?, 'Simpanan', ?, ?, ?)",
                [userId, jenis, nominal, tanggal]
            );
        } catch (err) {
            console.warn('Transaksi simpanan tidak tercatat:', err.message);
        }

        res.json({ message: 'Simpanan berhasil ditambah' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getAll = async (req, res) => {
    try {
        const userId = req.user.id;

        const [rows] = await db.query(`
            SELECT *
            FROM simpanan
            WHERE user_id = ?
            ORDER BY tanggal DESC, id DESC
        `, [userId]);

        res.json(rows);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.total = async (req, res) => {
    try {
        const userId = req.user.id;

        const [rows] = await db.query(`
            SELECT COALESCE(SUM(jumlah), 0) AS total
            FROM simpanan
            WHERE user_id = ?
        `, [userId]);

        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
