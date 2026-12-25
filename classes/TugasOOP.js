// Faktor koordinasi tim untuk tugas kelompok: +20% waktu
const FAKTOR_KOORDINASI = 0.2;

/**
 * Class induk: TugasAkademik
 * Menyimpan data dasar tugas dan rumus perhitungan prioritas.
 */
class TugasAkademik {
  constructor(judul, sisaHari, durasi, sks) {
    this.judul = judul;
    this.sisaHari = Number(sisaHari);
    this.durasi = Number(durasi);
    this.sks = Number(sks);
  }

  // Critical Ratio: CR = sisaHari / durasi
  hitungCR() {
    return this.sisaHari / this.durasi;
  }

  // Skor Urgensi: Skor = CR / sks (semakin kecil = semakin mendesak)
  hitungSkor() {
    return this.hitungCR() / this.sks;
  }

  // Status otomatis berdasarkan nilai CR
  getStatus() {
    const cr = this.hitungCR();
    if (cr < 1) return 'KRITIS';
    if (cr <= 1.5) return 'MENDESAK';
    return 'AMAN';
  }

  // Dioverride oleh class anak
  getJenis() {
    return 'Umum';
  }

  // Durasi yang dipakai dalam perhitungan CR
  getDurasiEfektif() {
    return this.durasi;
  }
}

/**
 * Class anak 1: TugasIndividu
 * Memakai perhitungan standar dari class induk.
 */
class TugasIndividu extends TugasAkademik {
  getJenis() {
    return 'Individu';
  }
}

/**
 * Class anak 2: TugasKelompok
 * POLYMORPHISM: hitungCR() di-override, durasi otomatis ditambah 20%
 * sebagai faktor koordinasi tim.
 */
class TugasKelompok extends TugasAkademik {
  getDurasiEfektif() {
    return this.durasi * (1 + FAKTOR_KOORDINASI);
  }

  hitungCR() {
    return this.sisaHari / this.getDurasiEfektif();
  }

  getJenis() {
    return 'Kelompok';
  }
}

module.exports = { TugasAkademik, TugasIndividu, TugasKelompok };
