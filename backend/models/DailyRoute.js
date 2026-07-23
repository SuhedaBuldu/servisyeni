const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const DailyRoute = sequelize.define('DailyRoute', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  sequence_number: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  estimated_pickup_time: {
    type: DataTypes.DATE,
    allowNull: true
  },
  actual_pickup_time: {
    type: DataTypes.DATE,
    allowNull: true
  },
  route_status: {
    type: DataTypes.ENUM('Scheduled', 'InProgress', 'Completed', 'Cancelled'),
    defaultValue: 'Scheduled'
  },
  route_date: {
    type: DataTypes.DATEONLY,
    allowNull: false
  }
});

module.exports = DailyRoute;