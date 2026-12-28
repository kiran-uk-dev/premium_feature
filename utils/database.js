const { Sequelize } = require('sequelize');

const sequelize = new Sequelize('signup_db', 'root', '', {
    dialect: 'mysql',
    host: 'localhost'
});

module.exports = sequelize;
