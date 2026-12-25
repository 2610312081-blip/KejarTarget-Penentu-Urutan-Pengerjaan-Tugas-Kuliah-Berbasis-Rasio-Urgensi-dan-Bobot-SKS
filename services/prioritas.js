const { Tugas, MataKuliah } = require('../models');
const { TugasIndividu, TugasKelompok } = require('../classes/TugasOOP');

const WARNA_STATUS = {
  KRITIS: 'danger',
  MENDESAK: 'warning',
  AMAN: 'success',
};

/**
 * Mengambil semua tugas dari database, membuat objek OOP sesuai jenisnya
 * (polymorphism), menghitung CR + Skor, lalu mengurutkan dari
 * Skor TERKECIL ke TERBESAR.
 */
async function hitungPrioritas() {
  try {
    const daftarTugas = await Tugas.findAll({ include: MataKuliah });

    const hasil = daftarTugas.map((t) => {
      const sks = t.MataKuliah.sks;

      // Pilih class sesuai jenis tugas
      const objekTugas =
        t.jenis === 'Kelompok'
          ? new TugasKelompok(t.judul, t.sisaHari, t.durasi, sks)
          : new TugasIndividu(t.judul, t.sisaHari, t.durasi, sks);

      const status = objekTugas.getStatus();

      return {
        id: t.id,
        judul: t.judul,
        jenis: objekTugas.getJenis(),
        namaMatkul: t.MataKuliah.namaMatkul,
        sks,
        sisaHari: t.sisaHari,
        durasi: t.durasi,
        durasiEfektif: objekTugas.getDurasiEfektif(),
        cr: objekTugas.hitungCR(),
        skor: objekTugas.hitungSkor(),
        status,
        warna: WARNA_STATUS[status],
      };
    });

    // Urut dari skor terkecil (paling mendesak) ke terbesar
    hasil.sort((a, b) => a.skor - b.skor);
    return hasil;
  } catch (error) {
    console.error('Gagal menghitung prioritas:', error);
    throw error;
  }
}

/**
 * Mengubah hasil perhitungan menjadi teks untuk file .txt
 */
function buatTeksJadwal(hasil) {
  const garis = '='.repeat(70);
  const tanggal = new Date().toLocaleString('id-ID');

  let teks = '';
  teks += `${garis}\n`;
  teks += 'KEJARTARGET - URUTAN PENGERJAAN TUGAS KULIAH\n';
  teks += `Dibuat pada: ${tanggal}\n`;
  teks += 'Urutan: Skor Urgensi terkecil (paling mendesak) ke terbesar\n';
  teks += `${garis}\n\n`;

  if (hasil.length === 0) {
    teks += 'Belum ada tugas yang tercatat.\n';
    return teks;
  }

  hasil.forEach((t, i) => {
    teks += `${i + 1}. ${t.judul}\n`;
    teks += `   Mata Kuliah   : ${t.namaMatkul} (${t.sks} SKS)\n`;
    teks += `   Jenis         : ${t.jenis}\n`;
    teks += `   Sisa Hari     : ${t.sisaHari}\n`;
    teks += `   Durasi        : ${t.durasi} hari` +
      (t.jenis === 'Kelompok'
        ? ` (efektif ${t.durasiEfektif.toFixed(2)} hari, +20% koordinasi)`
        : '') + '\n';
    teks += `   Critical Ratio: ${t.cr.toFixed(2)}\n`;
    teks += `   Skor Urgensi  : ${t.skor.toFixed(3)}\n`;
    teks += `   Status        : ${t.status}\n\n`;
  });

  teks += `${garis}\n`;
  teks += `Total tugas: ${hasil.length}\n`;
  return teks;
}

module.exports = { hitungPrioritas, buatTeksJadwal };
