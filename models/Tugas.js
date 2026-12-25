const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Tugas = sequelize.define('Tugas', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  judul: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Judul tugas tidak boleh kosong.' },
    },
  },
  jenis: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'Individu',
    validate: {
      isIn: {
        args: [['Individu', 'Kelompok']],
        msg: "Jenis tugas harus 'Individu' atau 'Kelompok'.",
      },
    },
  },
  sisaHari: {
    type: DataTypes.FLOAT,
    allowNull: false,
    validate: {
      isFloat: { msg: 'Sisa hari harus berupa angka.' },
      min: { args: [0], msg: 'Sisa hari tidak boleh negatif.' },
    },
  },
  durasi: {
    type: DataTypes.FLOAT,
    allowNull: false,
    validate: {
      isFloat: { msg: 'Durasi harus berupa angka.' },
      min: { args: [0.1], msg: 'Durasi minimal 0.1 hari.' },
    },
  },
});

module.exports = Tugas;
