const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Shuttle = sequelize.define('Shuttle', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  license_plate: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  seat_capacity: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  vehicle_model: {
    type: DataTypes.STRING,
    allowNull: true
  },
  current_passenger_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  is_operational: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
});

module.exports = Shuttle;