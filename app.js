const express = require('express');
const expressLayouts = require('express-ejs-layouts');
const path = require('path');

const { sequelize } = require('./models');
const jalankanSeed = require('./services/seed');
const routes = require('./routes');

const app = express();
const PORT = process.env.PORT || 3000;

// View engine + template inheritance
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'layout');

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.use('/', routes);

// 404
app.use((req, res) => {
  res.status(404).send('Halaman tidak ditemukan.');
});

// Sinkronisasi database -> seed -> jalankan server
async function mulai() {
  try {
    await sequelize.sync();
    console.log('Database SQLite siap.');
    await jalankanSeed();

    app.listen(PORT, () => {
      console.log(`KejarTarget berjalan di http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Gagal memulai aplikasi:', error);
    process.exit(1);
  }
}

mulai();
