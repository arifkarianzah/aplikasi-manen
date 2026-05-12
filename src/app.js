const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const app = express();

require('./config/db');

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));
app.use(express.static(path.join(__dirname, '../public')));

const routes = require('./routes');
const usersRoutes = require('./routes/users.routes');
const simpananRoutes = require('./routes/simpanan.routes');
const pinjamanRoutes = require('./routes/pinjaman.routes');
const transaksiRoutes = require('./routes/transaksi.routes');
const shuRoutes = require('./routes/shu.routes');

app.use('/', routes);
app.use('/', usersRoutes);
app.use('/simpanan', simpananRoutes);
app.use('/pinjaman', pinjamanRoutes);
app.use('/transaksi', transaksiRoutes);
app.use('/shu', shuRoutes);

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.get('/profile', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/profile.html'));
});

app.use((req, res) => {
    res.status(404).json({ message: 'Route tidak ditemukan' });
});

app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        return res.status(400).json({ message: 'Format JSON tidak valid' });
    }

    console.error(err);
    res.status(500).json({ message: 'Server error' });
});

module.exports = app;
