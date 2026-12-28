const Sequelize = require('sequelize');
const sequelize = require('../utils/database');

const Order = sequelize.define('order', {
    id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true
    },
    paymentId: Sequelize.STRING,
    paymentMethod: Sequelize.STRING,
    orderId: {
        type: Sequelize.STRING,
        unique: true
    },
    status: Sequelize.STRING 
});

module.exports = Order;
