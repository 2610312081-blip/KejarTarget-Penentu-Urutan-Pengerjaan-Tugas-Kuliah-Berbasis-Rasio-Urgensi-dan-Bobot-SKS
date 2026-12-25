const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const MataKuliah = sequelize.define('MataKuliah', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  namaMatkul: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Nama mata kuliah tidak boleh kosong.' },
    },
  },
  sks: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      isInt: { msg: 'SKS harus berupa bilangan bulat.' },
      min: { args: [1], msg: 'SKS minimal 1.' },
      max: { args: [6], msg: 'SKS maksimal 6.' },
    },
  },
});

module.exports = MataKuliah;
