const BaseRepository = require('./BaseRepository');
const { User, PassengerProfile, Line } = require('../models');

class UserRepository extends BaseRepository {
  constructor() {
    super(User);
  }

  findByEmail(email) {
    return User.findOne({ where: { email } });
  }

  findPassengersForMap() {
    return User.findAll({
      where: { role: 'Passenger', is_active: true },
      attributes: ['id', 'email', 'full_name', 'phone_number', 'role', 'is_active'],
      include: [
        {
          model: PassengerProfile,
          required: true,
          include: [
            {
              model: Line,
              attributes: ['id', 'line_name']
            }
          ]
        }
      ],
      order: [['full_name', 'ASC']]
    });
  }

  findPassengers() {
    return User.findAll({
      where: { role: 'Passenger' },
      attributes: ['id', 'email', 'full_name', 'phone_number', 'role', 'is_active'],
      include: [
        {
          model: PassengerProfile,
          required: false,
          include: [
            {
              model: Line,
              attributes: ['id', 'line_name']
            }
          ]
        }
      ],
      order: [['full_name', 'ASC']]
    });
  }

  findDrivers() {
    return User.findAll({
      where: { role: 'Driver' },
      attributes: ['id', 'email', 'full_name', 'phone_number', 'role', 'is_active'],
      order: [['full_name', 'ASC']]
    });
  }
}

module.exports = new UserRepository();
