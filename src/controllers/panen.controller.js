const db = require('../config/db');

exports.create = async (req, res) => {
    try {
        const { jumlah, tanggal } = req.body;
        const userId = req.user.id;

        if (!jumlah || Number(jumlah) <= 0 || !tanggal) {
            return res.status(400).json({
                message: 'Jumlah dan tanggal wajib diisi dengan benar'
            });
        }

        await db.query(
            'INSERT INTO panen (user_id, jumlah, tanggal) VALUES (?, ?, ?)',
            [userId, Number(jumlah), tanggal]
        );

        res.json({ message: 'Data panen berhasil disimpan' });
    } catch (err) {
        console.error('ERROR CREATE:', err);
        res.status(500).json({ message: err.message });
    }
};

exports.dashboard = async (req, res) => {
    try {
        const [result] = await db.query(`
            SELECT COALESCE(SUM(jumlah), 0) AS total_hari_ini
            FROM panen
            WHERE tanggal = CURDATE()
        `);

        res.json(result[0]);
    } catch (err) {
        console.error('ERROR DASHBOARD:', err);
        res.status(500).json({ message: err.message });
    }
};

exports.index = async (req, res) => {
    try {
        const [results] = await db.query(`
            SELECT panen.*, users.email, users.nama
            FROM panen
            JOIN users ON users.id = panen.user_id
            ORDER BY panen.tanggal DESC, panen.id DESC
        `);

        res.json(results);
    } catch (err) {
        console.error('ERROR INDEX:', err);
        res.status(500).json({ message: err.message });
    }
};

exports.indexNama = async (req, res) => {
    try {
        const [results] = await db.query(`
            SELECT
                panen.id,
                panen.jumlah,
                panen.tanggal,
                users.email,
                users.nama,
                users.foto
            FROM panen
            JOIN users ON users.id = panen.user_id
            ORDER BY panen.tanggal DESC, panen.id DESC
        `);

        res.json(results);
    } catch (err) {
        console.error('ERROR INDEX NAMA:', err);
        res.status(500).json({ message: err.message });
    }
};
