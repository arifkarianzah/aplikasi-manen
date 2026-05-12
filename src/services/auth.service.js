const db = require('../config/db');
const bcrypt = require('bcryptjs');

exports.login = async (email, password) => {
    const [results] = await db.query(
        'SELECT * FROM users WHERE email = ? LIMIT 1',
        [email]
    );

    if (!results || results.length === 0) {
        throw new Error('User tidak ditemukan');
    }

    const user = results[0];
    const savedPassword = String(user.password || '');
    const isMatch = savedPassword.startsWith('$2')
        ? await bcrypt.compare(password, savedPassword)
        : password === savedPassword;

    if (!isMatch) {
        throw new Error('Password salah');
    }

    return {
        id: user.id,
        nama: user.nama,
        email: user.email,
        role: user.role
    };
};
