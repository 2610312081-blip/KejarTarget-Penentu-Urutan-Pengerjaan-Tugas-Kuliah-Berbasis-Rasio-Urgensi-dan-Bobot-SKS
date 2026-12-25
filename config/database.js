const { Sequelize } = require('sequelize');
const path = require('path');

// SQLite menyimpan seluruh data di satu file: database.sqlite
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, '..', 'database.sqlite'),
  logging: false,
});

module.exports = sequelize;
