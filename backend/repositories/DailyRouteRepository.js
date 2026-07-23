const BaseRepository = require('./BaseRepository');
const { DailyRoute, PassengerProfile, Shuttle, User, Line } = require('../models');

class DailyRouteRepository extends BaseRepository {
  constructor() {
    super(DailyRoute);
  }

  findByDateAndLine(routeDate, lineId) {
    return DailyRoute.findAll({
      where: { route_date: routeDate },
      include: [
        {
          model: PassengerProfile,
          required: true,
          where: lineId ? { assigned_line_id: lineId } : undefined,
          include: [
            {
              model: User,
              attributes: ['id', 'full_name', 'email', 'phone_number']
            },
            {
              model: Line,
              attributes: ['id', 'line_name']
            }
          ]
        },
        {
          model: Shuttle,
          include: [
            {
              model: User,
              as: 'Driver',
              attributes: ['id', 'full_name', 'phone_number']
            },
            {
              model: Line,
              attributes: ['id', 'line_name']
            }
          ]
        }
      ],
      order: [
        [Shuttle, 'license_plate', 'ASC'],
        ['sequence_number', 'ASC']
      ]
    });
  }

  async cancelScheduledByDateAndLine(routeDate, lineId, options = {}) {
    const profiles = await PassengerProfile.findAll({
      where: { assigned_line_id: lineId },
      attributes: ['id'],
      transaction: options.transaction
    });
    const profileIds = profiles.map((profile) => profile.id);

    if (!profileIds.length) {
      return [0];
    }

    return DailyRoute.update(
      { route_status: 'Cancelled' },
      {
        where: {
          route_date: routeDate,
          route_status: 'Scheduled',
          passenger_profile_id: profileIds
        },
        ...options
      }
    );
  }
}

module.exports = new DailyRouteRepository();
