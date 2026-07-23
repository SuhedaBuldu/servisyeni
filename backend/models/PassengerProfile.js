const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PassengerProfile = sequelize.define(
  'PassengerProfile',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true
    },
    home_location: {
      type: DataTypes.GEOMETRY('POINT', 4326),
      allowNull: false
    },
    home_address: {
      type: DataTypes.STRING,
      allowNull: false
    },
    pickup_notes: {
      type: DataTypes.STRING,
      allowNull: true
    },
    assigned_line_id: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    }
  },
  {
    indexes: [
      {
        fields: ['home_location'],
        using: 'GIST'
      },
      {
        fields: ['assigned_line_id']
      }
    ]
  }
);

module.exports = PassengerProfile;
