const sequelize = require('../config/database');
const MataKuliah = require('./MataKuliah');
const Tugas = require('./Tugas');

// Relasi One-to-Many: satu MataKuliah punya banyak Tugas
MataKuliah.hasMany(Tugas, {
  foreignKey: { name: 'MataKuliahId', allowNull: false },
  onDelete: 'CASCADE',
});
Tugas.belongsTo(MataKuliah, {
  foreignKey: { name: 'MataKuliahId', allowNull: false },
});

module.exports = { sequelize, MataKuliah, Tugas };
