const db = require('../config/db');

exports.index = async (req, res) => {
    try {
        const user_id = req.user.id;

        // total simpanan user
        const [simpanan] = await db.query(`
            SELECT SUM(jumlah) as total FROM simpanan WHERE user_id=?
        `, [user_id]);

        // total semua simpanan
        const [totalAll] = await db.query(`
            SELECT SUM(jumlah) as total FROM simpanan
        `);

        const totalUser = simpanan[0].total || 0;
        const totalSemua = totalAll[0].total || 1;

        // contoh SHU global (misal 10jt)
        const shuGlobal = 10000000;

        // 🔥 hitung bagian user
        const shuUser = (totalUser / totalSemua) * shuGlobal;

        res.json({
            totalUser,
            totalSemua,
            shuUser
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};