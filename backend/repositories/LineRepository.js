const BaseRepository = require('./BaseRepository');
const { Line, Shuttle, PassengerProfile } = require('../models');

class LineRepository extends BaseRepository {
  constructor() {
    super(Line);
  }

  findAllWithRelations() {
    return Line.findAll({
      include: [
        {
          model: Shuttle,
          attributes: ['id', 'license_plate', 'seat_capacity', 'current_passenger_count', 'is_operational']
        },
        {
          model: PassengerProfile,
          attributes: ['id', 'home_address', 'is_active']
        }
      ],
      order: [['line_name', 'ASC']]
    });
  }
}

module.exports = new LineRepository();
