const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Line = sequelize.define(
  'Line',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    line_name: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    start_point: {
      type: DataTypes.GEOMETRY('POINT', 4326),
      allowNull: true
    },
    end_point: {
      type: DataTypes.GEOMETRY('POINT', 4326),
      allowNull: true
    },
    estimated_duration_minutes: {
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
        fields: ['start_point'],
        using: 'GIST'
      },
      {
        fields: ['end_point'],
        using: 'GIST'
      }
    ]
  }
);

module.exports = Line;
