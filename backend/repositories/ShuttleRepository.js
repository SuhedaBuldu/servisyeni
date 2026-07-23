const BaseRepository = require('./BaseRepository');
const { Shuttle, User, Line } = require('../models');

class ShuttleRepository extends BaseRepository {
  constructor() {
    super(Shuttle);
  }

  findAllWithRelations() {
    return Shuttle.findAll({
      include: [
        {
          model: User,
          as: 'Driver',
          attributes: ['id', 'full_name', 'email', 'phone_number']
        },
        {
          model: Line,
          attributes: ['id', 'line_name']
        }
      ],
      order: [['license_plate', 'ASC']]
    });
  }
}

module.exports = new ShuttleRepository();
