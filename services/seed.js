const { MataKuliah, Tugas } = require('../models');

/**
 * Mengisi data dummy hanya jika tabel MataKuliah masih kosong.
 */
async function jalankanSeed() {
  try {
    const jumlah = await MataKuliah.count();
    if (jumlah > 0) return;

    const pemweb = await MataKuliah.create({ namaMatkul: 'Pemrograman Web', sks: 3 });
    const basdat = await MataKuliah.create({ namaMatkul: 'Basis Data', sks: 4 });
    const statistika = await MataKuliah.create({ namaMatkul: 'Statistika', sks: 2 });

    await Tugas.bulkCreate([
      { judul: 'Membuat Website Portofolio', jenis: 'Individu', sisaHari: 5, durasi: 4, MataKuliahId: pemweb.id },
      { judul: 'Proyek Akhir Aplikasi Web', jenis: 'Kelompok', sisaHari: 10, durasi: 12, MataKuliahId: pemweb.id },
      { judul: 'Rancang ERD Sistem Perpustakaan', jenis: 'Individu', sisaHari: 7, durasi: 3, MataKuliahId: basdat.id },
      { judul: 'Laporan Normalisasi Database', jenis: 'Kelompok', sisaHari: 6, durasi: 5, MataKuliahId: basdat.id },
      { judul: 'Latihan Soal Regresi Linear', jenis: 'Individu', sisaHari: 3, durasi: 2, MataKuliahId: statistika.id },
    ]);

    console.log('Data dummy berhasil dibuat (3 mata kuliah, 5 tugas).');
  } catch (error) {
    console.error('Gagal menjalankan seed:', error);
  }
}

module.exports = jalankanSeed;
