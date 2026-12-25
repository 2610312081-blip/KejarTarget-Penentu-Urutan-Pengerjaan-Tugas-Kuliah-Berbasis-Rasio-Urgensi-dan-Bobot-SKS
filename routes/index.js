const express = require('express');
const path = require('path');
const fs = require('fs');
const { MataKuliah, Tugas } = require('../models');
const { hitungPrioritas, buatTeksJadwal } = require('../services/prioritas');

const router = express.Router();

// Helper: ambil pesan error dari Sequelize
function ambilPesanError(error) {
  if (error.errors && error.errors.length > 0) {
    return error.errors.map((e) => e.message).join(' ');
  }
  return error.message || 'Terjadi kesalahan pada server.';
}

// Helper: ubah isi form menjadi data tugas
function ambilDataTugas(body) {
  return {
    judul: (body.judul || '').trim(),
    jenis: body.jenis,
    sisaHari: parseFloat(body.sisaHari),
    durasi: parseFloat(body.durasi),
    MataKuliahId: parseInt(body.MataKuliahId, 10),
  };
}

/* ======================= HOME ======================= */
router.get('/', async (req, res) => {
  try {
    const daftarMatkul = await MataKuliah.findAll({
      include: Tugas,
      order: [['id', 'ASC']],
    });
    const hasil = await hitungPrioritas();
    const daftarTugas = [...hasil].sort((a, b) => a.id - b.id);

    res.render('index', {
      title: 'Home',
      daftarMatkul,
      daftarTugas,
      jumlahKritis: hasil.filter((t) => t.status === 'KRITIS').length,
      error: req.query.error || null,
      sukses: req.query.sukses || null,
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Terjadi kesalahan: ' + error.message);
  }
});

/* ================= MATA KULIAH (Create & Read) ================= */
router.post('/matkul', async (req, res) => {
  try {
    await MataKuliah.create({
      namaMatkul: (req.body.namaMatkul || '').trim(),
      sks: parseInt(req.body.sks, 10),
    });
    res.redirect('/?sukses=' + encodeURIComponent('Mata kuliah berhasil ditambahkan.'));
  } catch (error) {
    res.redirect('/?error=' + encodeURIComponent(ambilPesanError(error)));
  }
});

/* ======================= TUGAS: CREATE ======================= */
router.get('/tugas/tambah', async (req, res) => {
  try {
    const daftarMatkul = await MataKuliah.findAll({ order: [['namaMatkul', 'ASC']] });
    res.render('form', {
      title: 'Tambah Tugas',
      tugas: null,
      daftarMatkul,
      error: null,
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Terjadi kesalahan: ' + error.message);
  }
});

router.post('/tugas', async (req, res) => {
  const data = ambilDataTugas(req.body);
  try {
    await Tugas.create(data);
    res.redirect('/?sukses=' + encodeURIComponent('Tugas berhasil ditambahkan.'));
  } catch (error) {
    const daftarMatkul = await MataKuliah.findAll({ order: [['namaMatkul', 'ASC']] });
    res.render('form', {
      title: 'Tambah Tugas',
      tugas: data,
      daftarMatkul,
      error: ambilPesanError(error),
    });
  }
});

/* ======================= TUGAS: UPDATE ======================= */
router.get('/tugas/:id/edit', async (req, res) => {
  try {
    const tugas = await Tugas.findByPk(req.params.id);
    if (!tugas) {
      return res.redirect('/?error=' + encodeURIComponent('Tugas tidak ditemukan.'));
    }
    const daftarMatkul = await MataKuliah.findAll({ order: [['namaMatkul', 'ASC']] });
    res.render('form', {
      title: 'Edit Tugas',
      tugas,
      daftarMatkul,
      error: null,
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Terjadi kesalahan: ' + error.message);
  }
});

router.post('/tugas/:id/update', async (req, res) => {
  const data = ambilDataTugas(req.body);
  try {
    const tugas = await Tugas.findByPk(req.params.id);
    if (!tugas) {
      return res.redirect('/?error=' + encodeURIComponent('Tugas tidak ditemukan.'));
    }
    await tugas.update(data);
    res.redirect('/?sukses=' + encodeURIComponent('Tugas berhasil diperbarui.'));
  } catch (error) {
    const daftarMatkul = await MataKuliah.findAll({ order: [['namaMatkul', 'ASC']] });
    res.render('form', {
      title: 'Edit Tugas',
      tugas: { id: req.params.id, ...data },
      daftarMatkul,
      error: ambilPesanError(error),
    });
  }
});

/* ======================= TUGAS: DELETE ======================= */
router.post('/tugas/:id/hapus', async (req, res) => {
  try {
    const tugas = await Tugas.findByPk(req.params.id);
    if (!tugas) {
      return res.redirect('/?error=' + encodeURIComponent('Tugas tidak ditemukan.'));
    }
    await tugas.destroy();
    res.redirect('/?sukses=' + encodeURIComponent('Tugas berhasil dihapus.'));
  } catch (error) {
    res.redirect('/?error=' + encodeURIComponent(ambilPesanError(error)));
  }
});

/* ======================= HASIL URUTAN ======================= */
router.get('/hasil', async (req, res) => {
  try {
    const hasil = await hitungPrioritas();
    res.render('results', { title: 'Hasil Urutan', hasil });
  } catch (error) {
    console.error(error);
    res.status(500).send('Terjadi kesalahan: ' + error.message);
  }
});

/* ======= EXPORT .txt (ASYNC PROSES 2: fs.promises.writeFile) ======= */
router.get('/hasil/export', async (req, res) => {
  try {
    const hasil = await hitungPrioritas();
    const teks = buatTeksJadwal(hasil);

    const folderExport = path.join(__dirname, '..', 'exports');
    await fs.promises.mkdir(folderExport, { recursive: true });

    const lokasiFile = path.join(folderExport, 'jadwal-tugas.txt');
    await fs.promises.writeFile(lokasiFile, teks, 'utf8');

    // Langsung unduh ke komputer pengguna
    res.download(lokasiFile, 'jadwal-tugas-kejartarget.txt');
  } catch (error) {
    console.error('Gagal export file:', error);
    res.status(500).send('Gagal mengekspor file: ' + error.message);
  }
});

module.exports = router;
