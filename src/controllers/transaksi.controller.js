const db = require('../config/db');

// 📋 ambil transaksi user
exports.index = async (req, res) => {
    try {
        const user_id = req.user.id;

        const [rows] = await db.query(`
            SELECT * FROM transaksi
            WHERE user_id=?
            ORDER BY tanggal DESC
        `, [user_id]);

        res.json(rows);

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};